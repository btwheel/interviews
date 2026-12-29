> [!SUMMARY] In 60 seconds
>
> - Write the grain of each table as one sentence. The grain is what one row means. Keep it in the table comment.
> - Keep raw data append-only. Then every curated table can be rebuilt from it.
> - A star schema puts facts in the centre. Dimensions around them add the descriptive details.
> - Use surrogate keys. Use SCD type 2 when reports must match the value at the time of the event.
> - Make loads idempotent with a guard on the source timestamp. Backfill one business day at a time.

## Overview

A warehouse is only as good as its model. A model is the design of its tables. If the grain of a table is unclear (what one row means), two analysts count the same trade in different ways. If a load is not idempotent, a retry doubles the volume. Idempotent means that running a load twice gives the same result. If a dimension overwrites history, last year's reports change without warning. This lesson covers the choices a platform engineer makes for a warehouse. It covers layers, a star schema, keys, slowly changing dimensions, idempotent incremental loads, late data, backfills, schema changes, data contracts and quality checks.

By the end, you can:

- Model a trades fact table with user and instrument dimensions. Write the grain statement first.
- Write an idempotent incremental load with `MERGE` (PostgreSQL 15+) and with `INSERT ... ON CONFLICT`
- Implement SCD type 2 for a changing user attribute, with valid-from and valid-to columns
- Define data-quality checks and a freshness SLI. Write them as SQL.
- Plan a safe backfill and a schema change with expand and contract

## Engineering context

One trade is not one simple fact. An order goes through several steps. It is placed, partially filled, filled, cancelled or rejected. A fill is one piece of an order that was bought or sold. A user can change tier or country after a trade. An instrument can change its symbol. A symbol is the short code that names it. The fraud team can later fix a status. The warehouse gets all of these as change events. A change event is a record that something changed. The warehouse must answer simple questions in the same way every time:

- "How many executions did user 4421 make in December?" (one fact row per execution, filtered by a date key)
- "What was the notional per instrument per day?" Notional is the total value of a trade, quantity times price. Use a sum by a grouping key, not a join that makes duplicate rows.
- "Which tier was the user in when the trade was made?" Use a point-in-time dimension, which shows the value at a given moment. Do not use the current tier.

Modeling choices answer these questions before any SQL runs. SQL is the language used to query a database. A good model has one grain per table. It has stable keys, which are columns that identify each row and do not change. It records history clearly. Its loads can run twice.

## Technical deep dive

### Layers: raw, staging and curated

A layered warehouse splits the data into three layers. Each layer has its own job.

| Layer | Contents | Rules |
| --- | --- | --- |
| Raw | Source change events as they arrived, append-only, with details about each load (source timestamp, sequence, load id) | Never changed. Every replay starts here. |
| Staging | The latest version of each business key (the ID from the source system). Types are converted. Keys are matched to dimensions. | Rebuilt on each run. It is short-lived, or a view (a saved query). |
| Curated (marts) | Facts, dimensions and totals, with a written grain and an owner | Changed only by the load job. Analysts and data agents query this layer. |

Raw data makes replay possible. A replay runs the data again from the start. If a bug in the transformation is found next month, the curated layer is rebuilt from raw. Without raw data, the bad data is gone. In ELT, the transformation runs inside the warehouse after loading. This keeps the raw data intact.

```mermaid
flowchart LR
  R["Raw events append-only"] --> S["Staging latest per key"]
  S --> C["Curated facts and dimensions"]
  C --> Q["Reports and agents"]
```

*Each layer above raw can be rebuilt from raw.*

> [!ANALOGY] Think of it like
>
> Raw data is like git history. Curated tables are like a build output. The history is never rewritten. You can make the build again from it at any time. The comparison has a limit. A build is cheap to run again. Raw history grows, and it must be kept.

Raw keeps every event. The staging view keeps only the latest version of each trade:

```sql
CREATE TABLE raw.trade_events (
    load_id           bigint      NOT NULL,
    source_seq        bigint      NOT NULL,
    source_updated_at timestamptz NOT NULL,
    payload           jsonb       NOT NULL,
    PRIMARY KEY (load_id, source_seq)
);

CREATE VIEW staging.trades_latest AS
SELECT DISTINCT ON (payload->>'execution_id') payload, source_updated_at
FROM raw.trade_events
ORDER BY payload->>'execution_id', source_updated_at DESC, source_seq DESC;
```

> [!KEY] Main point
>
> Keep raw data append-only, which means new rows are only added. It is the only copy you can replay from.


### Grain statement

The grain is the most important sentence in a model. It says what one row means. Write it first. Put it in the table's comment, which is a note stored in the database.

For the trades fact table, one row is one execution. An execution is one fill of one order. An order filled in three pieces makes three rows. A cancelled order that never filled makes zero execution rows. Its status is kept in the order dimension, or in a separate order fact table.

Every measure must be additive at this grain, or be clearly marked as non-additive. Additive means you can add the values together and get a correct total. Notional (quantity times price) is additive across executions. A distinct count (the number of different users) is not additive across groups. The mart must compute it at the grain it needs. A mart is a table built for one group of reports.

> [!WARNING] Watch out
>
> A distinct count cannot be added up. Adding per-instrument user counts counts one user twice if they trade two instruments. Compute distinct counts at the grain the report needs.

Put the grain in the table comment, next to the key:

```sql
CREATE TABLE fact_trades (
    execution_id   bigint        PRIMARY KEY,
    order_id       bigint        NOT NULL,
    user_key       bigint        NOT NULL,
    instrument_key bigint        NOT NULL,
    date_key       integer       NOT NULL,
    quantity       numeric(18,4) NOT NULL,
    price          numeric(18,6) NOT NULL,
    notional       numeric(24,6) GENERATED ALWAYS AS (quantity * price) STORED,
    status         text          NOT NULL
);

COMMENT ON TABLE fact_trades IS
    'Grain: one row per execution (one fill) of one order.';
```

> [!KEY] Main point
>
> Write the grain as one sentence. Then let a key make the database enforce it.


### Star schema (Kimball)

A star schema puts one fact table in the centre. Dimension tables sit around it, like the points of a star. Facts hold measures, which are numbers you add up. Facts also hold foreign keys, which point to rows in other tables. Dimensions hold descriptive attributes, which are details such as names or tiers. Each foreign key points to one dimension row.

| Table | Type | Grain or key | Examples of columns |
| --- | --- | --- | --- |
| `fact_trades` | Fact | One row per execution | `execution_id`, `user_key`, `instrument_key`, `date_key`, `quantity`, `price`, `notional`, `status` |
| `dim_user` | Dimension, SCD type 2 | One row per user version | `user_key`, `user_id`, `tier`, `country`, `valid_from`, `valid_to`, `is_current` |
| `dim_instrument` | Dimension, SCD type 1 | One row per instrument | `instrument_key`, `instrument_id`, `symbol`, `instrument_type`, `currency` |
| `dim_date` | Dimension, static | One row per calendar day | `date_key`, `calendar_date`, `is_business_day` |

Why a star and not a snowflake? A snowflake splits dimensions into smaller sub-tables. A star keeps each dimension in one table. Joins are the steps that combine two tables. In a star, joins are shallow and simple. Columnar engines, which store data by column, handle wide dimensions well. Splitting dimensions into sub-dimensions saves little space. It also makes every query longer.

> [!ANALOGY] Think of it like
>
> A fact row is like a line on a receipt. It has an amount and a date. The product and the customer are like dimensions. You look them up for detail. The comparison has a limit. A receipt is printed once and never changes. Dimension rows get new versions over time.

A dimension with a surrogate key (a number the warehouse makes), and a fact row that points to it with a foreign key:

```sql
CREATE TABLE dim_instrument (
    instrument_key  integer   GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    instrument_id   text      NOT NULL UNIQUE,
    symbol          text      NOT NULL,
    instrument_type text      NOT NULL,
    currency        char(3)   NOT NULL
);

CREATE TABLE fact_trades (
    execution_id   bigint        PRIMARY KEY,
    instrument_key integer       NOT NULL REFERENCES dim_instrument (instrument_key),
    quantity       numeric(18,4) NOT NULL,
    price          numeric(18,6) NOT NULL
);
```

> [!KEY] Main point
>
> Facts hold the measures and the keys. Dimensions hold the descriptive details.


### Surrogate keys and natural keys

A natural key comes from the source system. Examples: `user_id`, `instrument_id`, `execution_id`. A surrogate key is a number the warehouse generates. Examples: `user_key`, `instrument_key`.

Use surrogate keys for dimensions and for the foreign keys in facts. There are three reasons:

- A surrogate key identifies one version of a dimension row. With SCD type 2, the natural `user_id` is the same for several versions. So it cannot be the primary key, which is the main ID of a table.
- Source systems can reuse or change natural keys. A surrogate key protects the model from these changes.
- Joins on small whole numbers are faster than joins on long text keys in columnar engines.

Keep the natural key in the dimension, next to the surrogate key. Loads look up rows by the natural key. Analysts can always trace a row back to the source. For the fact table, `execution_id` is a degenerate natural key. A degenerate key has no dimension table of its own. So it stays in the fact table, with a unique constraint. A unique constraint means no two rows can have the same value.

The surrogate key identifies one version of a user. The natural user_id stays indexed, so lookups are fast:

```sql
CREATE TABLE dim_user (
    user_key   bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    bigint      NOT NULL,
    tier       text        NOT NULL,
    valid_from timestamptz NOT NULL,
    valid_to   timestamptz NOT NULL DEFAULT 'infinity',
    is_current boolean     NOT NULL DEFAULT true
);

CREATE INDEX dim_user_user_id_idx ON dim_user (user_id);
```

> [!KEY] Main point
>
> Use surrogate keys for dimensions. Keep the natural key next to them, for lookups and tracing.


### SCD type 1 and type 2

A slowly changing dimension is a dimension whose details change over time. There are two common policies:

- **Type 1** overwrites the old value, so the history is lost. Use it for corrections, such as fixing a misspelt instrument name.
- **Type 2** adds a new row for each version. Each row has `valid_from` and `valid_to` dates. The old row is closed. Use it when reports must show the value at the time of the event. An example is the user's tier when a trade happened.

Type 2 needs a point-in-time join from the fact to the dimension. A join combines two tables on a matching column. Each fact matches the version where `valid_from` is at or before `executed_at`. It also matches where `valid_to` is after `executed_at`. The fact load finds `user_key` with this condition. So the fact stores the version that was valid at execution time. Later changes to the user do not change old facts.

> [!ANALOGY] Think of it like
>
> SCD type 2 is like a CV that lists every job with its start and end dates. Old jobs stay on the CV after a change. The comparison has a limit. A person writes a CV. The load job writes the valid-from and valid-to columns. The job must leave no gaps between versions.

> [!INTERVIEW] In the interview
>
> If asked how you model a changing attribute, name the policy first. Type 1 overwrites. Type 2 keeps versions. A strong answer adds the point-in-time join on valid_from and valid_to. It also explains why the fact must keep the version that was valid when the trade happened.

> [!WARNING] Watch out
>
> Joining the current dimension row to old facts makes old trades show the current tier. Join on the validity period instead. It runs from valid_from to valid_to.

Type 1 overwrites in place. Type 2 closes the current version and inserts the new one. Both happen in one transaction. A transaction is a group of changes that all succeed or all fail:

```sql
BEGIN;

UPDATE dim_instrument
SET symbol = 'NEWSYM'
WHERE instrument_id = 'instrument-1';

UPDATE dim_user
SET valid_to = now(), is_current = false
WHERE user_id = 42 AND is_current;

INSERT INTO dim_user (user_id, tier, valid_from, valid_to, is_current)
VALUES (42, 'gold', now(), 'infinity', true);

COMMIT;
```

> [!KEY] Main point
>
> Type 1 overwrites. Type 2 keeps versions. Each fact keeps the version that was valid when it happened.

### Idempotent incremental loads: MERGE and INSERT ... ON CONFLICT

An incremental load copies only new or changed rows. It must be idempotent. This means running it twice gives the same result. A plain `INSERT` from staging is not idempotent. A retry inserts the same rows again.

There are two patterns:

| Pattern | Use | Note |
| --- | --- | --- |
| `MERGE` (PostgreSQL 15+, and the warehouse equivalent) | Match on the business key. Update when the source is newer. Insert when the key is missing. | One statement. Each target row can match only one source row, so the staging input must be unique per key. |
| `INSERT ... ON CONFLICT (key) DO UPDATE ... WHERE` | PostgreSQL and other OLTP-style targets (databases built for many small changes) | A timestamp guard means an older version never overwrites a newer one. |

The guard is the main idea. A guard is a condition that must be true before a change happens. Here, an update happens only when the source version is newer than the stored one. A replayed event, or one that arrives out of order, then changes nothing.

```mermaid
flowchart TD
  I["Incoming source row"] --> Q{"Newer than stored row?"}
  Q -->|"Yes"| U["Update the target row"]
  Q -->|"No"| N["No change"]
```

*For a matched key, an older or replayed row changes nothing.*

> [!ANALOGY] Think of it like
>
> The guard works like a cache. A cache is a store of saved answers. The cache replaces a saved answer only when the new answer is newer. So a late, old answer is ignored. The comparison has a limit. A cache usually drops old entries. A warehouse keeps the newest version. It still accepts corrections that arrive later.

This MERGE updates only when the source row is newer. So a replayed row changes nothing:

```sql
MERGE INTO dim_instrument AS t
USING staging.instruments AS s
   ON t.instrument_id = s.instrument_id
WHEN MATCHED AND s.source_updated_at > t.source_updated_at THEN
    UPDATE SET symbol            = s.symbol,
               instrument_type   = s.instrument_type,
               source_updated_at = s.source_updated_at
WHEN NOT MATCHED THEN
    INSERT (instrument_id, symbol, instrument_type, source_updated_at)
    VALUES (s.instrument_id, s.symbol, s.instrument_type, s.source_updated_at);
```

> [!KEY] Main point
>
> A guard on the source timestamp makes a replayed row do nothing. So the load can run twice.


### Late-arriving data and watermarks

A late-arriving row is a fact whose event time is older than the load window that processes it. A load window is the period of data that one load run handles. Two times matter:

- **Event time** is `executed_at`, when the trade happened.
- **Source update time** is `source_updated_at`, when the row last changed in the source.

Load by source update time, not by event time. A correction of a trade from three days ago gets a new `source_updated_at`. The normal load then picks it up. A watermark is a marker of how far the load has got. The watermark is the newest `source_updated_at` that was fully loaded, minus a lookback. A lookback is extra time that is checked again. For example, it can be 48 hours. It absorbs delayed commits, which are changes saved late in the source. Rows inside the lookback are merged again. This is safe, because the load is idempotent.

After each run, the watermark moves to the newest loaded change, minus a 48-hour lookback:

```sql
CREATE TABLE etl_watermark (
    job       text        PRIMARY KEY,
    watermark timestamptz NOT NULL
);

UPDATE etl_watermark
SET watermark = (SELECT max(source_updated_at) FROM staging.trades_latest)
              - interval '48 hours'
WHERE job = 'trades_load';
```

> [!KEY] Main point
>
> Load by source update time. Merge the lookback window again. This is safe, because the load is idempotent.


### Backfills

A backfill runs old history again. You do it after a bug fix, a new column, or a missed day. Follow these rules:

- Split the work into parts by business date (`date_key`). Rebuild one day at a time, in order. Use one transaction per day.
- Tag each run with a run id. A run id is a label for one run. It lets you compare the old and new output, and roll back (undo the change) if needed.
- Keep the backfill and the daily job on the same code path. The code path is the set of code that runs. Two code paths produce two answers.

A backfill of one business date, in one transaction, with a run id. The run id lets you compare and roll back the output:

```sql
BEGIN;

DELETE FROM fact_trades_daily WHERE date_key = 20261221;

INSERT INTO fact_trades_daily (date_key, instrument_key, run_id, trades, notional)
SELECT date_key, instrument_key, 'backfill-20261222-01', count(*), sum(notional)
FROM fact_trades
WHERE date_key = 20261221
GROUP BY date_key, instrument_key;

COMMIT;
```

> [!KEY] Main point
>
> Rebuild one business day at a time. Use one transaction. Use the same code path as the daily job.

### Schema evolution: additive changes and expand and contract

Most changes are additive. Additive means you only add something new. Examples: a new nullable column (one that can be empty), a new dimension attribute, or a new mart. Additive changes do not break existing readers. A reader is anything that reads the table. Use additive changes by default.

Breaking changes are different. They include renaming a column, changing a type, or changing a grain. For these, use expand and contract:

1. Expand: add the new column or table next to the old one. Make it nullable. Do not add a default that rewrites the whole table.
2. Fill the new column from raw data, in batches.
3. Switch the readers and the load job to the new column. If needed, write to both columns for a short time. This is called dual writes.
4. Contract: remove the old column once no reader uses it. Announce the removal in the data contract.

```mermaid
flowchart LR
  E["Expand with new nullable column"] --> B["Backfill in key batches"]
  B --> S["Switch readers to new column"]
  S --> C["Contract by dropping old column"]
```

*Readers move to the new column before the old one is removed.*

First add a nullable column. Then fill it from the staging view, one key range at a time. Finally, remove the old column once no reader uses it:

```sql
ALTER TABLE fact_trades ADD COLUMN venue text;

UPDATE fact_trades AS f
SET venue = s.payload->>'venue'
FROM staging.trades_latest AS s
WHERE (s.payload->>'execution_id')::bigint = f.execution_id
  AND f.execution_id BETWEEN 1 AND 100000;

ALTER TABLE fact_trades DROP COLUMN legacy_venue;
```

> [!KEY] Main point
>
> Make additive changes by default. Use expand and contract for anything that breaks readers.

### Data contracts

A data contract is an agreement. It sits between the producer of a dataset (the team that makes it) and its consumers (the people and tools that use it). It covers:

- Schema: columns, types, keys, and whether a value can be empty (nullability)
- Semantics: what the data means. This covers the grain, units, time zone and the meaning of each status value.
- Service level: freshness (how new the data is), completeness (no missing rows), and how far back corrections arrive
- Ownership: a named team, and a channel (a place where people post messages) for breaking changes

Here is a data contract for fact_trades. It has all four parts in one file:

```yaml
dataset: fact_trades
owner: trading-data
schema:
  - {name: execution_id, type: bigint, nullable: false, key: primary}
  - {name: notional, type: numeric(24,6), nullable: false}
semantics:
  grain: one row per execution (one fill) of one order
  time_zone: Europe/Istanbul
  status_values: [filled, partially_filled, cancelled]
service_level:
  freshness_minutes: 60
  late_corrections_within_hours: 48
breaking_changes: notify the owner channel before the change ships
```

### Data-quality checks

Quality checks are queries. Each one returns the number of violations, which are rows that break a rule. Zero is the pass result. Run the checks after each load. Store the results. Alert on any non-zero result, or when the data is too old (a freshness breach).

| Check | Purpose | Typical threshold |
| --- | --- | --- |
| Not null on keys and measures | Find missing values caused by the load | 0 violations |
| Unique on `execution_id` | Find duplicate rows caused by a load | 0 violations |
| Referential: every `user_key` resolves | Find missing SCD versions | 0 violations |
| Accepted values for `status` | Find new status values from the source | 0 violations |
| Freshness: age of the latest load | Find a stalled pipeline (one that has stopped) | Under the SLA, for example 60 minutes |
| Volume anomaly | Find rows lost or duplicated without notice | Within 3 standard deviations (a measure of spread) of a 14-day baseline |

Freshness is an SLI (service level indicator). An SLI is a measure of service, such as how old the data is. An SLO (service level objective) sets a target for the SLI. For example: 95 percent of days, the fact is at most 60 minutes behind the source.

Here are three checks. Each query returns a violation count. Zero means pass:

```sql
SELECT count(*) AS violations
FROM fact_trades
WHERE status NOT IN ('filled', 'partially_filled', 'cancelled');

SELECT count(*) - count(DISTINCT execution_id) AS violations
FROM fact_trades;

SELECT count(*) AS violations
FROM fact_trades AS f
LEFT JOIN dim_user AS u ON u.user_key = f.user_key
WHERE u.user_key IS NULL;
```

> [!KEY] Main point
>
> A quality check is a query that returns a violation count. Zero means pass.

## Architecture

```mermaid
flowchart LR
  A["Source trades events"] --> B["Raw trade events append-only"]
  B --> C["Staging latest per execution"]
  C --> D["MERGE into fact_trades"]
  E["dim_user SCD type 2"] --> D
  F["dim_instrument"] --> D
  G["dim_date"] --> D
  D --> H["Daily mart"]
  D --> I["Quality checks"]
  H --> J["Reports and agents"]
  I --> K["Freshness alert"]
```

- Raw keeps every change event. No layer downstream holds the only copy of the data.
- Staging picks one version for each execution. It also finds the user version that was valid at execution time.
- The fact load is a `MERGE`. It is safe to run twice, and it ignores older versions.
- Dimensions are loaded before facts, so every foreign key finds its row.
- Quality checks run after the load. A failed check stops the mart refresh. So wrong numbers are not published.

## Code walkthrough

### DDL for the star schema

The DDL (the CREATE statements that define the tables) for the star schema:

```sql
CREATE SCHEMA IF NOT EXISTS curated;

CREATE TABLE curated.dim_date (
  date_key       int          PRIMARY KEY,              -- yyyymmdd
  calendar_date  date         NOT NULL UNIQUE,
  is_business_day boolean     NOT NULL
);

CREATE TABLE curated.dim_instrument (
  instrument_key  int          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  instrument_id   text         NOT NULL UNIQUE,         -- natural key from the source
  symbol          text         NOT NULL,
  instrument_type text         NOT NULL,
  currency        char(3)      NOT NULL
);

CREATE TABLE curated.dim_user (
  user_key    bigint       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     bigint       NOT NULL,                    -- natural key, repeats per version
  tier        text         NOT NULL,
  country     char(2)      NOT NULL,
  valid_from  timestamptz  NOT NULL,
  valid_to    timestamptz  NOT NULL DEFAULT 'infinity',
  is_current  boolean      NOT NULL DEFAULT true,
  CHECK (valid_to > valid_from)
);

CREATE UNIQUE INDEX dim_user_one_current ON curated.dim_user (user_id) WHERE is_current;
CREATE UNIQUE INDEX dim_user_version     ON curated.dim_user (user_id, valid_from);

CREATE TABLE curated.fact_trades (
  trade_key         bigint        GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  execution_id      text          NOT NULL UNIQUE,      -- one row per execution
  order_id          text          NOT NULL,
  user_key          bigint        NOT NULL REFERENCES curated.dim_user (user_key),
  instrument_key    int           NOT NULL REFERENCES curated.dim_instrument (instrument_key),
  date_key          int           NOT NULL REFERENCES curated.dim_date (date_key),
  executed_at       timestamptz   NOT NULL,
  side              text          NOT NULL CHECK (side IN ('buy', 'sell')),
  quantity          numeric(18,4) NOT NULL CHECK (quantity > 0),
  price             numeric(18,4) NOT NULL CHECK (price >= 0),
  notional          numeric(18,2) NOT NULL,
  status            text          NOT NULL CHECK (status IN ('filled', 'partially_filled', 'cancelled')),
  source_updated_at timestamptz   NOT NULL,
  loaded_at         timestamptz   NOT NULL DEFAULT now()
);

CREATE INDEX fact_trades_date ON curated.fact_trades (date_key);
```

Key lines:

- `execution_id` is unique. So the database enforces the grain, not only the documentation.
- `user_key` points to the version row, not to the natural `user_id`. The foreign key guarantees that every fact points to a valid version.
- The check constraints on `side` and `status` turn an unexpected source value into a load error. A check constraint is a rule the database checks on each row. Without it, a new value could reach reports silently.

### Idempotent load with MERGE

The staging view keeps one version for each execution. Then the fact is merged from it. Deduplication means removing duplicate rows. The view is the only place with this deduplication logic.

```sql
CREATE OR REPLACE VIEW stg.trades_latest AS
SELECT DISTINCT ON (execution_id)
  execution_id,
  order_id,
  user_id,
  instrument_id,
  executed_at,
  side,
  quantity,
  price,
  quantity * price AS notional,
  status,
  source_updated_at
FROM raw.trade_events
ORDER BY execution_id, source_updated_at DESC;

MERGE INTO curated.fact_trades AS f
USING (
  SELECT
    s.execution_id,
    s.order_id,
    u.user_key,
    i.instrument_key,
    (to_char(s.executed_at AT TIME ZONE 'Europe/Istanbul', 'YYYYMMDD'))::int AS date_key,
    s.executed_at,
    s.side,
    s.quantity,
    s.price,
    s.notional,
    s.status,
    s.source_updated_at
  FROM stg.trades_latest s
  JOIN curated.dim_user u
    ON u.user_id = s.user_id
   AND s.executed_at >= u.valid_from
   AND s.executed_at <  u.valid_to
  JOIN curated.dim_instrument i ON i.instrument_id = s.instrument_id
  WHERE s.source_updated_at >= now() - interval '48 hours'
) AS src
ON f.execution_id = src.execution_id
WHEN MATCHED AND f.source_updated_at < src.source_updated_at THEN
  UPDATE SET
    order_id          = src.order_id,
    user_key          = src.user_key,
    instrument_key    = src.instrument_key,
    date_key          = src.date_key,
    executed_at       = src.executed_at,
    side              = src.side,
    quantity          = src.quantity,
    price             = src.price,
    notional          = src.notional,
    status            = src.status,
    source_updated_at = src.source_updated_at,
    loaded_at         = now()
WHEN NOT MATCHED THEN
  INSERT (execution_id, order_id, user_key, instrument_key, date_key, executed_at,
          side, quantity, price, notional, status, source_updated_at)
  VALUES (src.execution_id, src.order_id, src.user_key, src.instrument_key, src.date_key,
          src.executed_at, src.side, src.quantity, src.price, src.notional, src.status,
          src.source_updated_at);
```

Key lines:

- `DISTINCT ON` with `ORDER BY source_updated_at DESC` keeps one row per execution. DESC sorts the newest row first. `MERGE` fails if two source rows match the same target row. So uniqueness is required here.
- The `WHEN MATCHED AND f.source_updated_at < src.source_updated_at` guard makes older or replayed versions do nothing. Running the statement twice changes nothing the second time.
- The 48-hour lookback on `source_updated_at` is the watermark. Rows older than the lookback are not checked again. Corrections older than the lookback need a backfill of the affected days.
- The user join uses the point-in-time condition on `valid_from` and `valid_to`. A trade keeps the tier it had when it executed.

### SCD type 2 update for dim_user

The job reads the latest user details into `stg.users`. It applies the changes in one transaction. Only tier and country are tracked here. They are the only details whose history matters for reporting.

```sql
BEGIN;

CREATE TEMP TABLE changed_users ON COMMIT DROP AS
SELECT s.user_id, s.tier, s.country, s.changed_at
FROM stg.users s
JOIN curated.dim_user d ON d.user_id = s.user_id AND d.is_current
WHERE (d.tier, d.country) IS DISTINCT FROM (s.tier, s.country);

UPDATE curated.dim_user d
SET valid_to   = c.changed_at,
    is_current = false
FROM changed_users c
WHERE d.user_id = c.user_id
  AND d.is_current;

INSERT INTO curated.dim_user (user_id, tier, country, valid_from, valid_to, is_current)
SELECT user_id, tier, country, changed_at, 'infinity', true
FROM changed_users;

INSERT INTO curated.dim_user (user_id, tier, country, valid_from, valid_to, is_current)
SELECT s.user_id, s.tier, s.country, s.changed_at, 'infinity', true
FROM stg.users s
WHERE NOT EXISTS (SELECT 1 FROM curated.dim_user d WHERE d.user_id = s.user_id);

COMMIT;
```

Key lines:

- The changed set is saved before the update. So the insert knows which users changed.
- `IS DISTINCT FROM` compares two values and treats NULL (no value) as a real value. Two NULLs count as equal. A NULL against a value counts as different. A plain `<>` would miss a change from NULL.
- The old version closes at `changed_at`. The new version opens at the same moment. `valid_from` is inclusive, so the start moment counts. `valid_to` is exclusive, so the end moment does not count. So no event matches two versions.
- A partial unique index is an index that applies only to some rows. The index `dim_user_one_current` makes it impossible for one user to have two current rows. This holds even if the job runs at the same time as another.
- The last statement inserts new users. The same job handles new and changed users.

### Quality checks as SQL

Each query returns the number of violations, or a value to compare. Run them after the load, in the same job. Fail the job when a check is breached.

```sql
-- Not null on keys and measures: expect 0
SELECT count(*) AS violations
FROM curated.fact_trades
WHERE user_key IS NULL OR instrument_key IS NULL OR notional IS NULL;

-- Unique grain: expect 0 (the constraint already enforces it; the check guards a rebuilt table)
SELECT execution_id, count(*) AS n
FROM curated.fact_trades
GROUP BY execution_id
HAVING count(*) > 1;

-- Referential: fact rows whose instrument is missing: expect 0
SELECT count(*) AS violations
FROM curated.fact_trades f
LEFT JOIN curated.dim_instrument i ON i.instrument_key = f.instrument_key
WHERE i.instrument_key IS NULL;

-- Accepted values: expect 0
SELECT count(*) AS violations
FROM curated.fact_trades
WHERE status NOT IN ('filled', 'partially_filled', 'cancelled');

-- Freshness SLI: age of the most recent load, in minutes
SELECT extract(epoch FROM now() - max(loaded_at)) / 60 AS freshness_minutes
FROM curated.fact_trades;

-- Volume anomaly: yesterday against a 14-day baseline, flag beyond 3 sigma
WITH target AS (
  SELECT count(*) AS n
  FROM curated.fact_trades
  WHERE date_key = to_char(current_date - 1, 'YYYYMMDD')::int
),
baseline AS (
  SELECT avg(n) AS mu, stddev_samp(n) AS sigma
  FROM (
    SELECT date_key, count(*) AS n
    FROM curated.fact_trades
    WHERE date_key BETWEEN to_char(current_date - 15, 'YYYYMMDD')::int
                       AND to_char(current_date - 2, 'YYYYMMDD')::int
    GROUP BY date_key
  ) d
)
SELECT t.n, b.mu, b.sigma, abs(t.n - b.mu) > 3 * b.sigma AS volume_anomaly
FROM target t
CROSS JOIN baseline b;
```

Key lines:

- The volume check compares a completed day with a baseline. The baseline leaves out the day itself. Including it would hide the anomaly.

## Practical implementation

Goal: build a small star schema in a local PostgreSQL 16 instance. Then prove the load is idempotent. Related lab: `lab-sql`.

1. Create the schema `curated` and the DDL from the walkthrough. Add three users and two instruments. Add a `dim_date` for the test days.
2. Create `raw.trade_events` with the same columns as the staging view. Insert six events. They are two executions. One of them is corrected later, with a higher `source_updated_at`.
3. Run the staging view and the `MERGE` load once. Write down the row count of `fact_trades`.
4. Run the same `MERGE` again. Change no data. Check that the row count and `loaded_at` are the same for every row. Write down the result.
5. Change one user's tier in `stg.users`. Run the SCD type 2 update. Check that the old version has `is_current = false` and a closed `valid_to`. Check that a trade from before the change still joins to the old tier.
6. Run the five quality checks. Add one bad row with status `'pending'`. Show that the accepted-values check returns 1.

Expected result: an idempotent load. A correct point-in-time join after the tier change. A failing check that names the bad row.

Evidence to paste: the `CREATE TABLE` statements you ran, the `MERGE` statement, the row counts from steps 3 and 4, the two rows showing the old and new `dim_user` versions from step 5, and the query output from step 6.

## Common mistakes

- **Starting with tables, not the grain.** Two analysts then count different things. Instead, write the grain statement first. Put it in the table comment.
- **Using a plain INSERT for incremental loads.** A retry creates duplicate rows. Instead, use `MERGE` or `INSERT ... ON CONFLICT`, with a guard on the source timestamp.
- **Joining the current dimension version to old facts.** Old trades show the current tier. Past reports change without warning. Instead, join on the validity period. Then each fact keeps the version that was valid when it happened.
- **Adding up distinct counts.** A user in two instruments counts twice in the total. Instead, compute distinct counts at the grain the report needs.
- **Using the natural key as the dimension primary key with SCD type 2.** Several versions share one key. The constraint fails, or the join creates duplicate rows. Instead, add a surrogate key. Add a partial unique index for the current version.
- **Running a breaking change in one step.** Renaming a column breaks every reader at once. Instead, use expand and contract. Announce the removal in the data contract.

## What you can skip

- **Specific warehouse product features.** Clustering keys, time-travel retention (how long old data can be queried) and pricing differ by vendor. Learn the ideas. Read the vendor docs when you join a team.
- **dbt internals.** dbt is a transformation framework. It is useful, but the modeling ideas here do not depend on it. Skip its macro system for this node.

## References

- [PostgreSQL current documentation: MERGE](https://www.postgresql.org/docs/current/sql-merge.html)
- [PostgreSQL current documentation: INSERT ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)
- [PostgreSQL current documentation: CREATE TABLE](https://www.postgresql.org/docs/current/sql-createtable.html)
- [PostgreSQL current documentation: Window functions](https://www.postgresql.org/docs/current/tutorial-window.html)
- [OpenMetadata documentation](https://docs.open-metadata.org/)
