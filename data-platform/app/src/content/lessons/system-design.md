> [!SUMMARY] In 60 seconds
>
> - Use one fixed order for a 45-minute design: requirements, SLOs, scale, flow, deep dive, failures, then cost and security.
> - Show the math with every assumption named. Label every number that is an assumption.
> - Pick the slowest model that meets the freshness target.
> - Assume at-least-once delivery. Make each consumer idempotent (safe to run twice on the same event).
> - Make backfills and schema changes routine: replayable sources, shadow tables and expand and contract.
> - Alert on freshness and completeness. Name the cost of retention.

## Overview

A data platform design round asks you to build a path. The path moves data from where it is written to where it is used. It must meet targets for freshness (how new the data is), correctness, uptime and cost. You have 35 to 45 minutes. The interviewer does not expect a finished system. They expect a structure you can defend. You need clear requirements, a few numbers that support your choices, a named failure for each stage, and a trade-off you can argue when challenged.

This lesson gives a fixed framework for that round. Then it shows three worked designs. They cover common data platform topics: change data capture (CDC, reading a database's change log and sending each change as an event) from PostgreSQL to a warehouse, a real-time per-user aggregate with deduplication, and a metadata and retrieval platform for an internal analytics agent. A warehouse is a large database built for reports and analysis.

By the end you can:
- Run a 45-minute design with a fixed structure
- Estimate throughput, storage and partitions with simple arithmetic
- Name the failure modes of each stage and how to reduce them
- Defend the batch or streaming choice and the delivery guarantee under follow-up questions

## Engineering context

A fintech data platform carries facts that affect money. These include orders, deposits, withdrawals, trades, balances, push events and user profiles. The same fact is needed in three places at once. The product service owns it. The analytics warehouse answers questions about it. The risk and notification services act on it within seconds. Copying that fact correctly, on time, and without double counting is the core problem.

Three properties make the problem hard:
- Writes are never lost. A lost deposit event is a reconciliation incident (a mismatch that someone must investigate and fix by hand).
- Consumers see duplicates. Every retry creates one.
- The platform runs all the time. You cannot stop it to fix a bug. So backfills (reprocessing old data) and schema changes (changes to the shape of the data) are normal work, not rare events.

## Technical deep dive

### The framework for a 45-minute design

Use the same order every time. The structure is what the interviewer scores first.

1. **Requirements (5 minutes).** Functional means what data moves, from which source, to which consumers, and what each consumer does with it. Non-functional means freshness, correctness, retention (how long data is kept), availability and cost. Write each one as a number. "Freshness under 60 seconds at the 99th percentile" is a requirement. "Fast" is not. The 99th percentile means 99 out of 100 cases meet the target.
2. **SLOs and failure budgets (3 minutes).** An SLO is a target for a service. Turn each requirement into an SLI, a measure you can track. Examples are freshness lag, completeness (rows in the source minus rows in the warehouse), correctness (reconciliation mismatches, where two systems disagree) and availability. A 99 percent target over 90 days gives a budget of 21.6 hours. The budget is the amount of failure you allow.
3. **Scale and back-of-envelope math (5 minutes).** Back-of-envelope math is quick estimates with round numbers. Count events per second, average and peak. Count event size, daily volume, retention, replication factor (number of copies) and partition count (number of parts a topic is split into). Keep the math simple. Say it aloud, one line at a time.
4. **High-level flow (7 minutes).** Draw ingestion (getting data in), processing, storage and serving (where users read the data). Name the technology at each stage and why. Do not argue details yet.
5. **Deep dive on the risky part (12 minutes).** This is usually the delivery guarantee, the state of a stream processor (the part that keeps data between events), or the backfill path. Let the interviewer choose if they want a different part.
6. **Failure modes and operations (6 minutes).** For each stage, say what fails, how you notice it, and what you do. Cover observability (knowing what the system is doing), alerts, and the runbook (a step-by-step fix guide) for the top two failures.
7. **Cost, security and evolution (5 minutes).** Cover retention cost, access control on personal data, schema changes, and what you would change at ten times the volume.

Say which step you are on. Interviewers often stop you in step 5 to test a specific claim. Be ready to go back to step 1 without losing the thread.

```mermaid
flowchart LR
  A["Requirements"] --> B["SLOs and budgets"]
  B --> C["Scale math"]
  C --> D["High level flow"]
  D --> E["Deep dive"]
  E --> F["Failures and operations"]
  F --> G["Cost and security"]
```

*Keep the order fixed, and say which step you are on when you move.*

> [!ANALOGY] Think of it like
>
> A pilot's checklist. The order is fixed, so no step is skipped when things are noisy. The analogy breaks here: a checklist is not up for debate, but the interviewer will challenge any step you give.

The running total of the 45 minutes, step by step:

```text
Step                            Minutes   Running total
1  Requirements                      5               5
2  SLOs and failure budgets          3               8
3  Scale and back-of-envelope        5              13
4  High-level flow                   7              20
5  Deep dive on the risky part      12              32
6  Failures and operations           6              38
7  Cost, security, evolution         5              43
```

> [!KEY] Key idea
>
> Use the same order every time. The interviewer scores the structure first.

### Back-of-envelope arithmetic

Use round numbers and show the steps. The goal is the right size of the answer (the order of magnitude), not the exact figure.

| Quantity | Formula | Example with an assumption (not real data) |
|---|---|---|
| Daily events | events per second times 86,400 | 5,000 per second is about 432 million per day |
| Raw bytes per day | events per day times average size | 432 million times 1 KB is about 432 GB per day |
| Replicated bytes per day | raw bytes times replication factor | 432 GB times 3 is about 1.3 TB per day on the brokers |
| Retention footprint | replicated bytes per day times retention days | 1.3 TB times 7 days is about 9 TB before compression |
| Partitions | peak throughput divided by per-partition target, then rounded up for parallelism | Choose a per-partition target and state it; it is a sizing assumption |
| Downtime budget | 0.01 times 90 days | 21.6 hours per 90 days (arithmetic from the uptime target) |

Two rules help. First, a partition (one ordered part of a topic) is the unit of ordering and of parallelism (how many workers can run at once). Count partitions against your consumer count, not only against throughput. Second, a consumer group (consumers that share one topic's work) cannot use more consumers than it has partitions. So the partition count limits how far you can scale.

The arithmetic for one assumed workload, with every step shown:

```text
Events per second (assumed)       5,000
x 86,400 seconds per day          432,000,000 events per day
x 1 KB average event              about 432 GB raw per day
x replication factor 3            about 1.3 TB per day on the brokers
x 7 days retention                about 9 TB before compression
Downtime at 99% over 90 days      0.01 x 90 days = 21.6 hours
```

> [!KEY] Key idea
>
> Name each requirement as a number. Then derive volume, storage and partitions from it. State every assumption you make.

### Batch versus streaming

Choose the slowest model that meets the freshness requirement. Batch means processing data in scheduled groups. Streaming means processing each event as it arrives. Streaming costs more to run. It needs stateful processors (jobs that keep data between events). It must handle late data (events that arrive after their time), reprocessing and on-call load (people awake to fix problems). Batch is simpler and easier to replay (run again on old data).

> [!ANALOGY] Think of it like
>
> A home kitchen versus a restaurant line. A home cook prepares one evening's meal in batches. A restaurant line keeps food moving as each order arrives, with more staff and more ways to fail. The analogy breaks because a restaurant can reprint one ticket, but a stream cannot easily replay one event without touching its state.

| Question | Points toward batch | Points toward streaming |
|---|---|---|
| Freshness target | Hours or the next day | Seconds to a few minutes |
| Consumer | Reports, dashboards, nightly models | Push notifications, risk checks, fraud rules |
| Correctness needs | Full recompute is cheap and clean | Results must update as events arrive |
| Replay | Rerun the job on a date range | Replay from an offset (a saved position in the log) or a snapshot |
| Team capacity | Few on-call engineers | Someone can own jobs that keep state |

A common hybrid is streaming for the hot path (the most urgent path) and a nightly batch that rebuilds the warehouse from the same source. The nightly batch lets you correct any streaming error at the end of the day.

> [!INTERVIEW] In the interview
>
> You may be asked whether a pipeline needs streaming at all. A strong answer starts from the freshness target, picks the slowest model that meets it, and names the operating cost of streaming: state, late data and on-call load.

Choose the freshness tier first, then the model:

```text
Freshness target         Shape
hours or next day        nightly batch into the warehouse
1 to 5 minutes           micro-batch every few minutes, same SQL
seconds                  streaming with per-key state
hot path plus rebuild    streaming for the hot path, nightly batch rebuilds the same tables
```

> [!KEY] Key idea
>
> Choose the slowest model that meets the freshness target. Streaming has to earn its operating cost.

### Delivery semantics and idempotency

Name the guarantee before you draw the arrow. The three terms are not the same.

- **At-most-once.** Commit (save the position) before processing. A crash loses the event.
- **At-least-once.** Process, then commit. A crash after processing and before the commit sends the event again. This is the default for Kafka consumers and for Debezium.
- **Effectively-once.** At-least-once delivery plus an idempotent write, so a duplicate has no visible effect. Kafka transactions can give exactly-once semantics inside Kafka itself. They do not cover a write to an external PostgreSQL table.

> [!WARNING] Watch out
>
> The processed-event marker (a record that says the event was already handled) and its effect must share one transaction (one all-or-nothing write). If they are written separately, a crash between them leaves one without the other.

```mermaid
sequenceDiagram
  participant B as Broker
  participant C as Consumer
  participant DB as PostgreSQL
  B->>C: Event evt-000981
  C->>DB: Apply effect and marker
  C-->>B: Crash before offset commit
  B->>C: Event evt-000981 again
  C->>DB: Marker found so nothing changes
```

*A redelivery is expected under at-least-once. The marker turns it into a no-op, which means nothing happens.*

The idempotent write usually takes one of three forms. It can be an upsert (insert the row, or update it if it exists) keyed on a natural key from the data itself. It can be a `processed_events` table keyed on an idempotency key (a unique ID for each event), written in the same database transaction as the effect. Or it can be an append with a sequence number that the reader deduplicates (removes duplicates). Choose the form that matches the target store.

> [!ANALOGY] Think of it like
>
> A stamped receipt at a counter. When the same payment slip arrives twice, the clerk checks the receipt number and does not charge again. The analogy breaks because the clerk can see the slip, while a database can check only a key that is written in the same transaction as the effect.

> [!INTERVIEW] In the interview
>
> You may be asked for the delivery guarantee of a CDC pipeline. A strong answer says at-least-once, names the idempotent write in the consumer, and explains why Kafka transactions do not reach PostgreSQL.

One SQL statement makes this effect idempotent. The event is recorded, and the count goes up only when the record is new:

```sql
CREATE TABLE processed_events (
    idempotency_key text        PRIMARY KEY,
    processed_at    timestamptz NOT NULL DEFAULT now()
);

WITH dedup AS (
    INSERT INTO processed_events (idempotency_key)
    VALUES ('evt-000981')
    ON CONFLICT (idempotency_key) DO NOTHING
    RETURNING idempotency_key
)
UPDATE trade_counts
SET trades = trades + 1
WHERE user_key = 42
  AND EXISTS (SELECT 1 FROM dedup);
```

> [!KEY] Key idea
>
> Name the delivery guarantee, then show the idempotent write that makes the effect safe.

### Backfills and replays

Every pipeline needs a path to reprocess old data. This is a backfill. Design it before you need it.

- Keep the source of truth replayable. This means a Kafka topic with enough retention (kept for long enough), or a snapshot (a saved copy) plus the change log.
- Make the consumer idempotent, so a replay of an hour of events changes nothing that was already correct.
- Run a backfill into a shadow table (a copy that is not live yet) or a new partition. Compare it with the live table, then switch. Do not overwrite the live table in place without a diff (a list of differences).
- Keep a watermark per partition. A watermark marks how far the data is complete, by offset or by timestamp.
- Throttle the backfill, which means limit its speed. A replay that doubles the load can cause the live incident it was meant to fix.

> [!ANALOGY] Think of it like
>
> Painting a new panel in a workshop, checking it against the old one, and then swapping them. The analogy breaks because a workshop panel does not have to keep up with new paint, while the shadow table must catch up with new events before the switch.

Backfill into a shadow table, compare the two, then switch the names:

```sql
CREATE TABLE trade_counts_shadow (LIKE trade_counts INCLUDING ALL);

-- backfill trade_counts_shadow from raw, one date at a time

SELECT count(*) AS mismatches
FROM trade_counts_shadow AS s
FULL JOIN trade_counts AS t USING (date_key, instrument_key)
WHERE s.trades IS DISTINCT FROM t.trades;

BEGIN;
ALTER TABLE trade_counts RENAME TO trade_counts_old;
ALTER TABLE trade_counts_shadow RENAME TO trade_counts;
COMMIT;
```

> [!KEY] Key idea
>
> Make the source replayable and the consumer idempotent. Write backfills into a shadow table, compare, then switch.

### Schema evolution

Schemas change while producers (services that write events) and consumers (services that read them) are live. Use the expand and contract pattern. Expand adds something new. Contract removes the old thing later.

1. Add the new field as optional. Producers write both the old and the new field.
2. Migrate consumers to read the new field, with a fallback to the old one.
3. Stop writing the old field.
4. Remove the old field after every consumer and every replay window (the time range you might replay) has passed.

```mermaid
flowchart LR
  A["Add optional field"] --> B["Consumers read new field"]
  B --> C["Stop writing old field"]
  C --> D["Remove old field"]
```

*Each step is safe for consumers that are still running. No step needs a flag day (a single moment when every system changes together).*

Never rename a field in place, and never change a field's type. In a registry-backed schema system (a central service that stores schemas), enforce backward compatibility (new readers can still read old data). Then an incompatible change fails at publish time, not in production.

A new optional field with a null default keeps the schema backward compatible:

```json
{
  "type": "record",
  "name": "Trade",
  "namespace": "example.trading",
  "fields": [
    {"name": "execution_id", "type": "string"},
    {"name": "notional", "type": "string"},
    {"name": "venue", "type": ["null", "string"], "default": null}
  ]
}
```

> [!KEY] Key idea
>
> Use expand and contract. Never rename a field or change its type in place.

### Observability

Measure the pipeline with SLIs, not only with infrastructure metrics. The key ones:

- Freshness: now minus the timestamp of the newest processed event, per topic and per consumer group.
- Consumer lag: the number of messages between the log end and the committed offset.
- Completeness: source row count minus target row count over a window, checked on a schedule.
- Correctness: sampled reconciliation with a known-good value, and the count of duplicates rejected by the idempotency check.
- Dead-letter volume: events sent to a retry or failure topic (a side topic for events that failed), per hour.

Alert on symptoms that matter to the data consumer. An example is freshness above target for ten minutes. Do not alert on every broker restart. A broker is a Kafka server.

> [!WARNING] Watch out
>
> A stopped CDC connector keeps WAL on the primary until it resumes, so the primary's disk can fill. WAL is the write-ahead log, the database's record of every change. A replication slot is the database's bookmark for one reader. Alert on replication slot lag as well as on freshness.

An alert that fires when freshness stays above target for ten minutes, not on restarts:

```yaml
groups:
  - name: trades-pipeline
    rules:
      - alert: TradesFreshnessBreach
        expr: pipeline_freshness_seconds{pipeline="trades"} > 3600
        for: 10m
        labels:
          severity: page
        annotations:
          summary: Trades data is more than 60 minutes behind the source
```

> [!KEY] Key idea
>
> Alert on the symptoms the data consumer feels, such as freshness and completeness. Do not alert on every infrastructure event.

### Security and cost

- Personal and financial fields need access control at table or column level (who can read which table or column). They also need masking for analysts (showing hidden or partial values). Use read-only, role-scoped connections for any agent or human query.
- Log every query and every consumer write with an identity, so an incident has a trail.
- Cost follows retention and replication. Reduce retention on raw topics once the warehouse holds the data. Compress the stored data. Put a cost number next to every storage choice in your answer.

Retention cost on the raw topic, before and after the warehouse holds the data:

```text
Raw topic, replicated, before compression
  retention 7 days    1.3 TB per day x 7  = about 9.1 TB on the brokers
  retention 1 day     1.3 TB per day x 1  = about 1.3 TB on the brokers
  saved by the change                     = about 7.8 TB of broker disk
```

> [!KEY] Key idea
>
> Cost follows retention and replication. Put a number next to every storage choice.

## Architecture

### Design (a): CDC from PostgreSQL to the warehouse

The product service writes its business row and an outbox row in one transaction. Debezium reads the WAL through a logical replication slot and publishes the outbox rows. A sink or consumer lands the events in the raw warehouse layer (the data as it arrived). A scheduled MERGE (an SQL command that inserts or updates rows in one step) builds the curated layer (the cleaned, final tables).

```mermaid
flowchart LR
  A["Service writes order and outbox in one transaction"] --> B[PostgreSQL WAL]
  B --> C[Debezium connector]
  C --> D[Kafka topic by aggregate type]
  D --> E[Consumer with processed events check]
  E --> F[Raw layer in warehouse]
  F --> G[Scheduled MERGE into curated layer]
  G --> H[Analytics and agents]
```

- The outbox row and the business row commit together. The dual-write problem (writing to two systems that can disagree) disappears from the request path.
- Debezium reads the WAL, so it adds no query load to the service tables. The replication slot keeps WAL until the connector confirms it. That is why a stopped connector can fill the primary's disk.
- The EventRouter routes each row to a topic by aggregate type (the kind of business object, such as an order). It keys messages by aggregate id. This keeps the order of one aggregate inside one partition.
- Consumers deduplicate on the idempotency key before they apply the effect.
- The warehouse MERGE is idempotent, so a rerun over the same batch changes nothing.

### Design (b): real-time per-user aggregate with deduplication

Push-notification events arrive from several topics. The same logical event can be emitted twice after a retry. The platform must count sent notifications per user per hour. It must suppress a duplicate within a fifteen-minute window. Results must appear within seconds.

```mermaid
flowchart LR
  A[Campaign topic] --> M[Merge sources]
  B[Send topic] --> M
  C[Open topic] --> M
  M --> K[Select key user id]
  K --> D[Dedup window store]
  D --> W[Count per user per hour]
  W --> S[Suppress and emit result]
  S --> O[Result topic]
```

- Re-keying by user id moves the data to a new partition set. This is a repartition topic (a new topic that holds the re-keyed data). It costs network and disk, so count it in the arithmetic.
- The dedup store keeps one entry per event key for the window length. Memory and disk grow with the events in the window, not with time since start.
- The built-in Kafka Streams suppression operator waits for stream time (time read from the event timestamps) to advance. So a quiet topic can stall results. A wall-clock punctuator (a timer that reads the real clock) fixes that trade-off. The cost is ordering by processing time, the order in which events are handled, not when they happened.

### Design (c): metadata and retrieval platform for an analytics agent

An internal agent answers questions by generating SQL over the warehouse. Permissions and validation must sit outside the prompt (the instructions given to the model). The knowledge the agent uses must come from the catalog, not from a stale copy.

```mermaid
flowchart LR
  A[Catalog] --> B[Scheduled indexing job]
  B --> C[Embeddings and vector index]
  U[User question] --> R[Retrieve schema context]
  C --> R
  R --> G[Model gateway]
  G --> V[SQL validator]
  V --> E[Read-only role-scoped query]
  E --> L[Audit log]
  L --> O[Answer with source tables]
```

- The indexing job re-embeds only tables whose metadata changed. This limits cost and keeps the index fresh.
- The validator parses the SQL, checks the tables against the user's allowed set, adds a row limit and rejects writes. It runs before the query leaves the service.
- The warehouse connection uses a read-only role per user group. So a bug in the validator still cannot write.
- The audit log records user, question, generated SQL and row count for every query.

## Code walkthrough

The first example is the idempotent consumer for design (a). It writes the business effect and the processed-event marker in one PostgreSQL transaction. So a crash either applies both or neither. It uses `pg` in TypeScript.

```ts
import { Pool, PoolClient } from 'pg'

export type OutboxEvent = {
  idempotencyKey: string
  aggregateId: string
  eventType: string
  payload: { accountId: string; amountMinor: number }
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export async function applyOnce(evt: OutboxEvent): Promise<'applied' | 'duplicate'> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const marker = await client.query(
      `INSERT INTO processed_events (idempotency_key, processed_at)
       VALUES ($1, now())
       ON CONFLICT (idempotency_key) DO NOTHING`,
      [evt.idempotencyKey],
    )
    if (marker.rowCount === 0) {
      await client.query('ROLLBACK')
      return 'duplicate'
    }
    await applyEffect(client, evt)
    await client.query('COMMIT')
    return 'applied'
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

async function applyEffect(client: PoolClient, evt: OutboxEvent): Promise<void> {
  if (evt.eventType !== 'deposit.posted') return
  await client.query(
    `INSERT INTO account_daily_totals (account_id, day, total_minor)
     VALUES ($1, current_date, $2)
     ON CONFLICT (account_id, day)
     DO UPDATE SET total_minor = account_daily_totals.total_minor + EXCLUDED.total_minor`,
    [evt.payload.accountId, evt.payload.amountMinor],
  )
}
```

Key lines:
- The `processed_events` insert is the gate. `rowCount === 0` means the key was already there. The effect is skipped and the transaction ends cleanly.
- The marker and the effect share one transaction. Without that, a crash between them leaves a marker with no effect, or an effect with no marker. Both are wrong.
- The projection (the summary table) uses `ON CONFLICT ... DO UPDATE` with addition. It is safe for the first delivery only because the marker blocks the second one. Say so out loud, because it is the design's key assumption.
- Amounts are integers in minor units (the smallest unit of money, such as kuruş), so no floating-point rounding (small errors from decimal numbers) enters the total.

The second example is the warehouse step for design (a). It applies the latest change per key from a raw change log to the curated table. It is idempotent for a given batch.

```sql
MERGE INTO curated.orders AS t
USING (
  SELECT DISTINCT ON (order_id) *
  FROM raw.orders_cdc
  WHERE batch_id = $1
  ORDER BY order_id, source_lsn DESC
) AS s
ON t.order_id = s.order_id
WHEN MATCHED AND s.op = 'd' THEN DELETE
WHEN MATCHED AND s.source_lsn > t.source_lsn THEN
  UPDATE SET status = s.status, amount_minor = s.amount_minor, source_lsn = s.source_lsn
WHEN NOT MATCHED AND s.op <> 'd' THEN
  INSERT (order_id, status, amount_minor, source_lsn)
  VALUES (s.order_id, s.status, s.amount_minor, s.source_lsn);
```

Key lines:
- `DISTINCT ON` keeps only the newest change per key within the batch. It is PostgreSQL syntax. In another warehouse, use `ROW_NUMBER` over the same partition and order.
- The guard `s.source_lsn > t.source_lsn` stops an older change from overwriting a newer one if batches arrive out of order. The LSN (log sequence number) is the position of the change in the database log.
- A delete operation `op = 'd'` removes the row. Debezium emits `c`, `u`, `d` and `r` for create, update, delete and snapshot read.
- `MERGE` is available in PostgreSQL 15 and later, which fits the PostgreSQL 16 target in this plan.

The third example is the retrieval guard for design (c). It checks that every table in a generated query is allowed for the user before the query runs. In production it uses a parser for real SQL. The function below shows the decision, not the parser.

```ts
export type Decision = { ok: true; sql: string } | { ok: false; reason: string }

const WRITE_WORDS = /\b(insert|update|delete|drop|alter|truncate|grant)\b/i

export function guardQuery(sql: string, allowedTables: ReadonlySet<string>, referencedTables: string[]): Decision {
  if (WRITE_WORDS.test(sql)) return { ok: false, reason: 'write statements are not allowed' }
  const blocked = referencedTables.filter((t) => !allowedTables.has(t))
  if (blocked.length > 0) return { ok: false, reason: `tables not allowed: ${blocked.join(', ')}` }
  const limited = /\blimit\s+\d+/i.test(sql) ? sql : `${sql.replace(/;\s*$/, '')} LIMIT 1000`
  return { ok: true, sql: limited }
}
```

Key lines:
- The keyword check is a backstop (a last safety net), not the control. The real control is the read-only database role, which the code cannot bypass.
- `referencedTables` must come from a SQL parser (a tool that reads the structure of SQL). A regex (a text pattern match) over the text misses quoted identifiers (names in quotes) and CTE names (named sub-queries). Say that in the interview.
- The default `LIMIT` protects the warehouse from a runaway scan (a query that reads too much data). It belongs in the validator, not in the prompt.

## Practical implementation

Build design (a) end to end on your machine, using Docker.

1. Write `create_table.sql`, `create_publication.sql` and `create_connector.json` for the outbox table. Use design (a) and the Debezium documentation.
2. Start PostgreSQL with logical replication (a mode that streams changes), Kafka and Kafka Connect with `docker compose`. Then register the connector.
3. Insert one order and one outbox row in a single transaction. Then read the Kafka topic and note the topic name and the key.
4. Create the `processed_events` and `account_daily_totals` tables. Run `applyOnce` with the same event twice. The second call must return `duplicate`.
5. Stop the consumer, restart the connector, and count the duplicates the consumer sees. Write down the number you observe. It is your evidence that at-least-once delivery is real.
6. Write a one-page design note with requirements, the three numbers from the back-of-envelope table, and the failure modes you saw.

Expected result: a second delivery of the same event returns `duplicate` and leaves the total unchanged. You also have a recorded count of duplicates after the restart.

Evidence to keep: the `applyOnce` output for both calls, the Kafka consumer output with the duplicate count, and the design note.

## Common mistakes

- **Claiming exactly-once across Kafka and PostgreSQL.** No single transaction spans both. Name at-least-once delivery and show the idempotent write that makes the effect effectively once.
- **Starting with the technology.** Drawing Kafka and Spark first, then asking what they are for. Start with requirements and numbers. Then choose the tool.
- **Skipping the arithmetic.** Saying "a lot of events" instead of "about 430 million a day at 1 KB each". Show the math, even if the inputs are assumptions you state.
- **Ignoring the replication slot.** A stopped CDC connector keeps WAL on the primary until it resumes. Name the disk-growth risk and the alert on slot lag.
- **Designing without backfills.** A pipeline with no replay path forces a manual fix after every bug. Show how a corrected consumer reprocesses a date range into a shadow table.
- **Renaming a field in place.** This breaks every consumer that has not yet deployed. Use expand and contract.
- **Putting access control only in the prompt.** A model can be talked out of a rule. Enforce table permissions in the validator and the database role.

## What you can skip

- **Global multi-region active-active designs.** Know the single-region design well. Mention active-active (every region takes writes) only as a follow-up question. The plan covers the basics.
- **Consensus algorithms and the internals of Raft or Paxos.** Raft and Paxos are ways for servers to agree. You will not be asked to prove them in a data platform round.
- **Vendor-specific managed-service tuning.** Name the managed option and its trade-off. Skip the console settings.
- **Full Kafka broker and KRaft internals.** Know partitions, replication and consumer groups. That covers the design round.
- **Model training and fine-tuning for the agent.** The agent design is about retrieval, validation and permissions, not about the model.

## References

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Apache Kafka Streams documentation](https://kafka.apache.org/documentation/streams/)
- [Debezium documentation](https://debezium.io/documentation/)
- [Debezium PostgreSQL connector documentation](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [PostgreSQL documentation: MERGE](https://www.postgresql.org/docs/current/sql-merge.html)
- [OpenMetadata](https://open-metadata.org/)
