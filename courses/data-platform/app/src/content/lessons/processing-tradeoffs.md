> [!SUMMARY] In 60 seconds
>
> - Transactional, analytical and streaming systems trade speed, freshness, consistency and cost in different ways.
> - A columnar layout reads far fewer bytes for a total over many rows. A row layout is cheap for one full row.
> - Pick the freshness level first. Seconds need streaming. Minutes fit micro-batch. Hours fit a daily batch.
> - Pipelines are eventually consistent. So state the freshness, and make every change safe to apply twice.
> - Use one business time zone and one distinct count per grain. Then all three versions give the same numbers.

## Overview

Data systems split into three families. Transactional systems (OLTP) take many small writes. They answer point reads in milliseconds. Analytical systems (OLAP) scan a large history. They answer totals over millions or billions of rows. Streaming systems process events as they arrive. They keep derived results up to date. Each family makes different trade-offs in storage layout, latency, consistency and cost. Data platform interviews expect you to know these trade-offs well. So this lesson goes deep, with numbers and a worked example.

This lesson uses one example all the way through. The example is daily active traders and traded volume per instrument. You will compute it in three ways: SQL on a replica, a warehouse model and a streaming aggregate. Then you compare what each one costs.

By the end you can:

- Compare row and columnar storage with a real query. Explain the difference in I/O and CPU.
- Explain when streaming is worth its running cost. Say when micro-batch or a daily batch is the better choice.
- Place PostgreSQL, the data warehouse and Kafka on a map of latency and consistency.
- Explain MVCC snapshots, at-least-once delivery and eventual consistency between a source and a derived table.
- Write the same metric as SQL for OLTP and for a warehouse. Write it as a small streaming aggregator.

## Engineering context

A fintech app makes three kinds of data at the same time. The order and trade path writes a `trades` row when a user buys or sells. The balance path updates a deposit or a wallet. The product path sends push notifications. It also records opens and clicks. Each kind has a different owner, a different latency need and a different query shape.

The business asks these questions of this data:

- "How many users traded today, and how much volume did each instrument do?" (a daily report, a few minutes of delay is fine)
- "Is this order suspicious right now?" (a fraud decision, seconds at most)
- "Show this user's balance after the last trade." (a point read on the transactional store, milliseconds)
- "How did active traders change over the last 18 months, by cohort?" (a heavy scan over years of history)

No single system answers all four well. PostgreSQL is excellent for the second and third questions. It is poor for the fourth question at scale. A columnar warehouse is excellent for the fourth question. It is acceptable for the first. A stream processor answers the second question fastest. But it is the most expensive to run correctly. A platform engineer picks the right tool for each path. The engineer also keeps the copies consistent.

## Technical deep dive

### Row storage versus columnar storage

A row store writes all columns of one record next to each other. PostgreSQL keeps rows in heap pages of 8 KB by default. Each row, called a tuple, has a header of about 23 bytes. The header also holds the MVCC fields `xmin` and `xmax`. After the header come the column values. To read one column for many rows, the engine still reads every page. So it reads every column of every row.

A columnar store writes each column as its own sequence. The values of one column sit next to each other. This gives three advantages:

| Property | Row store (PostgreSQL heap) | Columnar store (warehouse, Parquet, ORC) |
| --- | --- | --- |
| Data read for `sum(amount)` | Every column of every row, in pages | Only the `amount` column chunks |
| Compression | Weak. Rows mix types and values | Strong. Similar values sit next to each other (run-length, dictionary, bit-packing, delta) |
| CPU work per value | Tuple by tuple, through the executor | Vectorized. Batches of a few thousand values run in a tight loop |
| Pruning | Indexes on selected columns | Column chunks and row groups store min and max values, so whole chunks get skipped |
| Point write or update | Cheap: one page, one row | Expensive: columns get rewritten, so updates go into batches |
| Point read of one full row | Cheap: one page | Expensive: one value is read from each column |

These differences explain how each query behaves. An OLTP query that fetches one trade by id reads one page in a row store. So it is fast. An OLAP query that sums one column over a billion rows reads one compressed column in a columnar store. So it is also fast. The same OLAP query in a row store reads far more bytes. It also uses more CPU for each value.

> [!ANALOGY] Think of it like
>
> A row store works like one folder per customer, with every detail inside. A columnar store works like one drawer per field. A question about one field opens only that drawer. The analogy breaks down because a drawer holds values as they are. A column compresses well because its neighbouring values are similar.

Run this on a PostgreSQL table to see how many buffers a one-column total reads:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT sum(amount) FROM trades;

EXPLAIN (ANALYZE, BUFFERS)
SELECT sum(amount) FROM trades WHERE execution_id = 918273;
```

> [!KEY] Key idea
>
> A columnar layout reads fewer bytes for wide totals. A row layout is cheaper for fetching one full row.


### Why SELECT sum(amount) over 1B rows is fast in a columnar warehouse and slow in PostgreSQL

Assume a `trades` table with 1 billion rows. Each row is about 150 bytes with all columns. The `amount` column is 8 bytes. Treat these numbers as a rough model, not a benchmark:

- PostgreSQL reads about 150 GB of heap pages for the query. It sends each tuple through the executor. It checks visibility for each tuple. Then it adds up the values one row at a time. Parallel workers help. But a scan of this size usually takes minutes on one node. The exact time depends on the hardware and the cache.
- A columnar warehouse reads only the `amount` column. That is about 8 GB raw, and often 1 to 3 GB after compression. If the query has a filter, the warehouse skips chunks that the filter cannot match. It runs the sum in batches on many nodes at once. The same sum usually finishes in seconds.

The lesson for the interview is not "columnar is always better". Columnar wins on wide scans and totals. Row storage wins on small reads and writes. Each choice costs something on the other workload.

```mermaid
flowchart LR
  Q["Sum amount over 1B rows"] --> R["Row store reads whole pages"]
  Q --> C["Columnar reads one column"]
  R --> RB["About 150 GB read"]
  C --> CB["About 1 to 3 GB after compression"]
```

*Reading one column instead of whole rows cuts the bytes read.*

The same sum at the two extremes, as a sketch of bytes and work:

```text
PostgreSQL heap, 1,000,000,000 rows
  bytes read       about 150 GB (every column of every row)
  work             one tuple at a time, visibility checked per tuple

Columnar warehouse, amount column only
  amount column    8 bytes x 1,000,000,000 = 8 GB raw
  bytes read       about 1 to 3 GB after compression (assumed 3x to 8x)
  work             vectorized batches, spread across nodes
```

> [!KEY] Key idea
>
> Pick the store by the query's shape. Wide scans favour columns. Point reads favour rows.


### OLTP, OLAP and streaming compared

| Dimension | OLTP (PostgreSQL) | OLAP (warehouse) | Streaming (Kafka plus Kafka Streams or Flink) |
| --- | --- | --- | --- |
| Typical latency for one result | Milliseconds | Seconds to minutes | Milliseconds per event. Result freshness is seconds |
| Data freshness | Immediate (same transaction) | Minutes to hours behind the source, depending on the load schedule | Seconds behind the source, plus watermark delay |
| Consistency model | Serializable or snapshot isolation inside one database | Snapshot per load. Consistent only inside what was loaded | At-least-once delivery. Exactly-once needs idempotent state or transactions |
| Query shape | Point reads, small writes, joins on keys | Scans, wide totals, joins across fact and dimension tables | Per-event changes, joins to reference data, windowed totals |
| Concurrency | Thousands of short transactions per second | Tens of heavy queries per cluster | Many partitions, one task per partition |
| Cost driver | Storage, write amplification and vacuum | Storage (cheap) and compute per query | Always-on compute and state stores, plus operations work |
| Typical failure modes | Lock contention, long transactions blocking vacuum, bloat, replica lag | Late or missing loads, schema drift, expensive queries, stale dashboards | Consumer lag, rebalances, duplicates, late events, lost state stores |
| Example tools | PostgreSQL, Debezium | BigQuery and other warehouses | Kafka, Kafka Streams |

Use this table as a map. Do not memorize it as a list. In an interview, first ask what the freshness and correctness needs are. Then pick the cheapest system that meets them.

> [!INTERVIEW] In the interview
>
> Expect the question "which store fits this query?". A strong answer starts with the freshness and correctness need. It names the cheapest system that meets that need. Then it gives the cost driver. Say which trade-off you accept. Also say what you would check first on the job.

The same question at the two ends of the table, with the latency each one should meet:

```sql
-- OLTP: one trade by key, milliseconds
SELECT * FROM trades WHERE execution_id = 918273;

-- OLAP: a scan and aggregate over history, seconds to minutes
SELECT date_key, instrument_key, count(*) AS trades, sum(notional) AS notional
FROM fact_trades
GROUP BY date_key, instrument_key;
```

> [!KEY] Key idea
>
> Start from the freshness and correctness needs. Then pick the cheapest system that meets them.


### MVCC, ACID and consistency in pipelines

PostgreSQL uses multiversion concurrency control (MVCC). A write creates a new row version with its transaction id. A reader sees a snapshot. A snapshot is the set of transactions committed before the snapshot was taken. Readers do not block writers. Writers do not block readers. That is why an OLTP service and a reporting query can run on the same database. But MVCC has costs:

- Old row versions stay on disk until `VACUUM` removes them. A long query holds back the cleanup point. That causes bloat on busy tables.
- A query on a standby can conflict with WAL replay. The setting `max_standby_streaming_delay` trades query cancellations against replica lag. `hot_standby_feedback` reduces cancellations. But it moves the cleanup point back to the primary.
- The default isolation level is READ COMMITTED. Each statement sees a new snapshot. REPEATABLE READ gives one snapshot per transaction. SERIALIZABLE checks for conflicts. So the result matches some serial order.

Pipelines between systems are eventually consistent. A warehouse table shows the source as of the last successful load. Between two loads, the two systems disagree. That is correct behaviour, not a bug. What must be true is:

- The derived data matches the source once the pipeline catches up.
- Every source change is applied at least once. Applying it twice does not change the result. This is called idempotent processing.
- The pipeline can state its freshness. For example: "the trades mart is at most 60 minutes behind the source".

Delivery rules matter here. A Debezium-to-Kafka pipeline with a retry can deliver a change more than once. So the consumer must remove duplicates. Some write-ups say an outbox gives an "exactly-once" guarantee. That claim goes too far. The real guarantee is at-least-once delivery from the outbox. The effect is effectively-once only when the consumer is idempotent. For example, it uses an `idempotency_key` header and an upsert. Say it politely in an interview: "The outbox gives at-least-once. An exactly-once effect needs an idempotent consumer."

> [!WARNING] Watch out
>
> Do not call a streaming pipeline exactly-once because the broker or a document says so. Retries and rebalances cause duplicates. So state at-least-once, and make the consumer idempotent.

Two transactions can see different snapshots of the same table at REPEATABLE READ:

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*) FROM trades;   -- snapshot taken here
-- a second session commits an insert into trades
SELECT count(*) FROM trades;   -- same count as before
COMMIT;
```

> [!KEY] Key idea
>
> Pipelines are eventually consistent. So state the freshness, and make every change safe to apply twice.

### When streaming is worth it

Streaming costs more than batch. It needs compute that runs all the time. It needs state stores, watermarks, replay tools and on-call work. Streaming is worth the cost when the answer loses value over time:

| Use case | Freshness needed | Best fit |
| --- | --- | --- |
| Fraud or risk score on an order | Seconds | Streaming with per-user state |
| Push or in-app notification triggered by an event | Seconds | Streaming or an outbox consumer |
| Live balance or portfolio feature shown in the app | Seconds | Read from the transactional store or a cache, fed by streaming |
| Operations dashboard for a support team | One to five minutes | Micro-batch (every minute) or streaming with a simple sink |
| Daily active traders and volume report | Hours | Daily batch into the warehouse |
| Monthly cohort analysis | Days | Batch with full history |

Micro-batch sits between the two. A scheduler loads new partitions every few minutes. It is simpler than streaming. It reuses the batch code. Usually it is enough for dashboards. The cost is the batch interval plus the load time.

```mermaid
flowchart TD
  Q{"Does the answer lose value within seconds?"} -->|"Yes"| S["Streaming job"]
  Q -->|"No"| M{"Is a few minutes enough?"}
  M -->|"Yes"| MB["Micro-batch every minute"]
  M -->|"No"| D["Daily batch or full history"]
```

*Pick the cheapest freshness level that meets the need.*

Pick the cheapest freshness level that meets the requirement:

```text
Freshness needed        Shape to build
seconds                 streaming job with per-key state and watermarks
1 to 5 minutes          micro-batch every minute, reusing the batch SQL
hours                   daily batch into the warehouse
days                    batch over full history
```

> [!KEY] Key idea
>
> Streaming costs more than batch. Use it only when the answer loses value within seconds.

### Lambda and Kappa, briefly

Lambda architecture has two paths. A batch layer is complete, slow and correct. A speed layer is incremental, fast and approximate. A serving layer merges the two. Its weakness is two code paths for one metric.

Kappa architecture has one streaming path. It uses an append-only log, Kafka. To reprocess history, it replays the log into a new job version. Kappa needs a log with enough retention. It also needs a way to run two versions side by side. Most teams are closer to "batch plus a narrow stream" than to either pure form.

> [!ANALOGY] Think of it like
>
> Lambda works like a restaurant with a slow kitchen for full meals and a quick counter for snacks. Both are served from one menu. The analogy breaks down because a restaurant cannot replay its kitchen from the start to fix a mistake. Kappa does exactly that with the log.

Lambda keeps two paths. Kappa replays one log. The two shapes differ at the serving layer:

```text
Lambda
  source -> batch layer  (full recompute, slow, correct)  --+
  source -> speed layer  (incremental, fast, approximate) --+--> serving layer

Kappa
  source -> append-only log (Kafka, long retention)
         -> job v1 (current)
         -> job v2 (replays the log from the start, then replaces v1)
```

> [!KEY] Key idea
>
> Lambda keeps two code paths. Kappa replays one log to reprocess history.

### HTAP, briefly

HTAP systems run transactional and analytical queries in one engine. They usually keep an in-memory or columnar copy of recent rows. This cuts pipeline work. But it moves the trade-off into the engine. The analytical load competes with the transactional load. The columnar copy may also lag behind. In an interview, mention HTAP as a valid option for small scale. Then explain why a fintech platform usually keeps analytics off the primary database. The reasons are isolation and cost.

A recent-rows copy inside the same engine serves two query paths:

```text
writes -> primary (OLTP)
             |
             +-- transactional reads -> primary         (isolated from analytics)
             +-- analytical scans    -> columnar copy  (may lag the primary)
```

> [!KEY] Key idea
>
> HTAP can serve both loads. But analytics usually stays off the primary for isolation and cost.

### The worked example in three shapes

The metric has three parts. For each day and instrument, count the distinct traders, the trades and the traded notional. Also count the total distinct traders per day.

There are three ways to build it:

1. SQL on a PostgreSQL read replica. It is simple. Its data is fresh to within the replica lag. But it competes with reporting load on a database that also serves orders. Each run scans history. Distinct counts are expensive. It works for a small product. It breaks as history and traffic grow.
2. A warehouse model. Facts land in a columnar table with one row per execution. A daily job adds new partitions to a mart. Queries hit the mart, which is small and fast. Freshness equals the load interval. Late trades are handled by reloading the affected partition.
3. A streaming aggregate. Each trade event updates a tumbling window per day and instrument. A tumbling window is a fixed time block with no overlap. The result comes out when the window closes. Freshness is seconds. The price is state, watermarks and rules for late events. Distinct counts need either sets (small scale) or approximate sketches such as HyperLogLog (large scale).

```mermaid
flowchart LR
  E["Trade event arrives"] --> U["Update window state"]
  U --> W["Watermark passes window end"]
  W --> O["Emit daily result"]
```

*A day is emitted only after the watermark passes its end.*

> [!ANALOGY] Think of it like
>
> Counting a crowd three ways works like this. You count heads at the door after the event. You keep a running tally during the event. Or you use a live clicker. The analogy breaks down because a batch rebuild can correct a late trade. A head count at the door cannot be fixed afterwards.

Two traps to name in the interview:

- The daily total of distinct traders is not the sum of distinct traders per instrument. A user who trades two instruments counts twice in that sum. Compute the total with its own distinct count.
- Day boundaries are a business decision. A trade at 01:30 on 2 January in Istanbul (UTC+3) is 22:30 UTC on 1 January. Use the business time zone in every version. Otherwise the three numbers will disagree.

> [!WARNING] Watch out
>
> A UTC day boundary moves late-night Istanbul trades to the wrong day. Define the business time zone once. Use it in every version.

The two traps, with numbers:

```text
Trader A trades AAPL and TSLA on 2026-12-21

  distinct traders per instrument, summed:  AAPL 1 + TSLA 1 = 2   (wrong total)
  distinct traders for the day:             1                     (correct)

Trade at 01:30 on 2 January in Istanbul (UTC+3)
  same instant in UTC:   22:30 on 1 January
  business day:          2 January, so a UTC day boundary would count it on 1 January
```

> [!KEY] Key idea
>
> Keep one definition of the metric, one business time zone and one distinct count per grain. Then the versions will agree.

## Architecture

```mermaid
flowchart LR
  A["PostgreSQL trades OLTP"] --> B["Debezium WAL reader"]
  B --> C["Kafka trade events topic"]
  C --> D["Stream aggregator daily windows"]
  D --> E["Fresh aggregate store"]
  A --> F["Batch extract to warehouse"]
  F --> G["Raw trades table"]
  G --> H["Curated daily mart"]
  H --> I["BI and reports"]
  E --> I
```

- The transactional path (PostgreSQL) is the source of truth. Writes are short. They never wait for analytics.
- Debezium reads the WAL and sends change events to Kafka. It does not query the trades table.
- The stream aggregator keeps daily state for each instrument. It sends out closed windows. Its output is fresh, but it must be reconciled.
- The batch extract loads raw rows into the warehouse. A curated mart is rebuilt or updated for each day partition. This mart sits behind most reports.
- Reports read the mart for history. They read the stream output for the current day. Both must use the same definitions. That is why the definitions live in one place (the SQL and the grain statement in the modeling lesson).

## Code walkthrough

### Version 1: OLTP SQL on a PostgreSQL replica

The replica is read-only. Use a filter on `executed_at` with an index. Then the query does not scan all history. This query gives the correct answer for a small product. It is also a useful check for the other two versions.

```sql
-- Table used in all three versions:
-- trades(trade_id bigint primary key, user_id bigint, instrument_id int,
--        side text, quantity numeric(18,4), price numeric(18,4),
--        notional numeric(18,2), executed_at timestamptz, status text)

CREATE INDEX IF NOT EXISTS trades_executed_at_idx ON trades (executed_at)
  INCLUDE (user_id, instrument_id, notional)
  WHERE status = 'filled';

SELECT
  (date_trunc('day', t.executed_at AT TIME ZONE 'Europe/Istanbul'))::date AS business_day,
  t.instrument_id,
  count(DISTINCT t.user_id)  AS active_traders,
  count(*)                   AS trade_count,
  sum(t.notional)            AS traded_notional
FROM trades t
WHERE t.status = 'filled'
  AND t.executed_at >= now() - interval '30 days'
GROUP BY 1, 2
ORDER BY 1 DESC, 2;

SELECT
  (date_trunc('day', executed_at AT TIME ZONE 'Europe/Istanbul'))::date AS business_day,
  count(DISTINCT user_id) AS active_traders_total
FROM trades
WHERE status = 'filled'
  AND executed_at >= now() - interval '30 days'
GROUP BY 1
ORDER BY 1 DESC;
```

Key lines:

- `AT TIME ZONE 'Europe/Istanbul'` sets the business day before the date is cut. Without it, trades between 00:00 and 03:00 local time land on the previous day.
- The partial index `WHERE status = 'filled'` keeps the index small. It matches the query filter. The planner can use it only when the query repeats the same filter.
- `count(DISTINCT ...)` per instrument and the total are two separate queries on purpose. The total is not a sum of the per-instrument values.
- Check the plan with `EXPLAIN (ANALYZE, BUFFERS)` on the replica. A sequential scan over years of history is the warning sign. It means this design has reached its limit.

### Version 2: warehouse model, incremental per day

The warehouse has a raw table. It has a curated fact table with one row per execution. It also has a mart that is rebuilt for each day partition. The SQL below is generic.

```sql
CREATE TABLE IF NOT EXISTS mart_daily_instrument_activity (
  business_day   date     NOT NULL,
  instrument_id  int      NOT NULL,
  active_traders bigint   NOT NULL,
  trade_count    bigint   NOT NULL,
  traded_notional numeric(18,2) NOT NULL,
  built_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (business_day, instrument_id)
);

-- Rebuilds one day. Safe to re-run: the DELETE and INSERT are in one transaction.
BEGIN;

DELETE FROM mart_daily_instrument_activity
WHERE business_day = DATE '2026-12-21';

INSERT INTO mart_daily_instrument_activity
  (business_day, instrument_id, active_traders, trade_count, traded_notional)
SELECT
  f.business_day,
  f.instrument_id,
  count(DISTINCT f.user_key)  AS active_traders,
  count(*)                    AS trade_count,
  sum(f.notional)             AS traded_notional
FROM fct_trades f
WHERE f.business_day = DATE '2026-12-21'
  AND f.status = 'filled'
GROUP BY f.business_day, f.instrument_id;

COMMIT;
```

Key lines:

- The fact table `fct_trades` has one row per execution. Its `business_day` is already set. The load computed it from the business time zone. So the mart does not work out time zones again.
- Rebuilding one partition by delete and insert makes the job idempotent. A retry after a failure rebuilds the same day with the same result.
- On a columnar engine, the query reads only `business_day`, `instrument_id`, `user_key`, `notional` and `status`. Most of the table's width is never read.
- The daily total of distinct traders is a second, similar query. It uses only `business_day`. Store it in a separate mart. That keeps the grain clear.
- Late trades: if a correction arrives for yesterday, rebuild yesterday. This is why the design is partitioned by day.

### Version 3: streaming tumbling-window aggregator in TypeScript

The aggregator below has no dependencies. It runs on Node.js 20 or later, with `tsx` or after compiling. In production, the events come from a Kafka consumer. The window state lives in a state store with checkpoints. The logic stays the same.

```ts
export type TradeEvent = {
  tradeId: string;
  userId: string;
  instrumentId: number;
  notional: number;
  executedAt: number; // event time, epoch milliseconds
};

export type WindowResult = {
  windowStart: number;
  instrumentId: number;
  trades: number;
  volume: number;
  activeTraders: number;
};

type WindowState = {
  windowStart: number;
  instrumentId: number;
  trades: number;
  volume: number;
  users: Set<string>;
};

export class TumblingAggregator {
  private readonly windows = new Map<string, WindowState>();
  private readonly seenTradeIds = new Set<string>();
  private watermark = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly sizeMs: number,
    private readonly allowedLatenessMs: number,
    private readonly emit: (result: WindowResult) => void,
  ) {}

  ingest(event: TradeEvent): { accepted: boolean } {
    if (this.seenTradeIds.has(event.tradeId)) {
      return { accepted: false };
    }
    this.seenTradeIds.add(event.tradeId);

    this.watermark = Math.max(this.watermark, event.executedAt - this.allowedLatenessMs);

    const windowStart = Math.floor(event.executedAt / this.sizeMs) * this.sizeMs;
    if (windowStart + this.sizeMs <= this.watermark) {
      return { accepted: false };
    }

    const key = `${windowStart}:${event.instrumentId}`;
    let state = this.windows.get(key);
    if (!state) {
      state = { windowStart, instrumentId: event.instrumentId, trades: 0, volume: 0, users: new Set() };
      this.windows.set(key, state);
    }
    state.trades += 1;
    state.volume += event.notional;
    state.users.add(event.userId);

    this.closeReadyWindows();
    return { accepted: true };
  }

  private closeReadyWindows(): void {
    for (const [key, state] of this.windows) {
      if (state.windowStart + this.sizeMs <= this.watermark) {
        this.emit({
          windowStart: state.windowStart,
          instrumentId: state.instrumentId,
          trades: state.trades,
          volume: state.volume,
          activeTraders: state.users.size,
        });
        this.windows.delete(key);
      }
    }
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

const aggregator = new TumblingAggregator(DAY_MS, TWO_HOURS_MS, (r) => {
  console.log(new Date(r.windowStart).toISOString(), r.instrumentId, r.trades, r.volume, r.activeTraders);
});

const day = Date.UTC(2026, 11, 21);
const sample: TradeEvent[] = [
  { tradeId: "t1", userId: "u1", instrumentId: 7, notional: 1200, executedAt: day + 9 * 3600e3 },
  { tradeId: "t2", userId: "u2", instrumentId: 7, notional: 300, executedAt: day + 10 * 3600e3 },
  { tradeId: "t2", userId: "u2", instrumentId: 7, notional: 300, executedAt: day + 10 * 3600e3 },
  { tradeId: "t3", userId: "u1", instrumentId: 7, notional: 800, executedAt: day + 23 * 3600e3 },
  { tradeId: "t4", userId: "u3", instrumentId: 9, notional: 50, executedAt: day + 12 * 3600e3 },
  { tradeId: "t5", userId: "u9", instrumentId: 7, notional: 90, executedAt: day + 10 * 3600e3 },
  { tradeId: "t6", userId: "u4", instrumentId: 7, notional: 10, executedAt: day + DAY_MS + 3600e3 },
];

for (const event of sample) {
  aggregator.ingest(event);
}
```

Key lines:

- `watermark` is the latest event time seen, minus the allowed lateness. It only moves forward. A window closes once the watermark passes its end.
- The check `if (windowStart + sizeMs <= watermark)` drops events that arrive after their window closed. In production, the drop is a metric, not a silent discard.
- `seenTradeIds` removes duplicates from at-least-once input. In production, this set must be bounded. Use a state store with a retention time. An unbounded set is a memory leak.
- `users` is an exact set. Memory grows with the number of distinct traders in each window. At large scale, replace it with a HyperLogLog sketch. You accept a small error.
- This sketch keys the windows by UTC day. For the business day, compute the window start with the Istanbul offset, as in the SQL version. Keep one definition for all three versions.

## Practical implementation

Goal: measure the difference between row and columnar storage on your own machine. Write down the numbers you see.

1. Start a local PostgreSQL 16 instance. Create `trades` with 10 million rows using `generate_series`. Use `numeric(18,2)` for `notional`. Use a `timestamptz` for `executed_at`, spread over 90 days.
2. Run `SELECT sum(notional) FROM trades;` twice. Record the time of the second run. The first run may read from disk.
3. Run `EXPLAIN (ANALYZE, BUFFERS) SELECT sum(notional) FROM trades;`. Record the buffer count and the plan node type.
4. Export the same table to Parquet with the DuckDB CLI. DuckDB is a local columnar engine. It is only used here for the exercise. Run `SELECT sum(notional) FROM 'trades.parquet';` and record the time.
5. Run `SELECT count(*) FROM trades WHERE executed_at >= now() - interval '1 day';` in both systems. Compare the plans. Explain why the columnar engine reads less data.
6. Write three sentences. Explain why PostgreSQL is slower for the total. Explain why it is faster for a point read. Explain what the trade-off means for a fintech reporting workload.

Expected result: two timings and two plan excerpts. Your sentences should mention pages or column chunks, vectorized execution, and the cost of updates in a columnar store.

Evidence to paste: the `EXPLAIN (ANALYZE, BUFFERS)` output from step 3, the two timings from steps 2 and 4, and the three sentences from step 6.

## Common mistakes

- **Running analytics on the primary PostgreSQL.** It competes with order writes. Long queries hold back vacuum. It also mixes isolation concerns. Instead, use a replica for light queries and a warehouse for history.
- **Assuming a streaming pipeline is exactly-once because the broker says so.** Retries and rebalances cause duplicates. Instead, make the consumer idempotent. State the guarantee as at-least-once with idempotent effects.
- **Summing distinct counts across groups.** A user in two instruments is counted twice. Instead, compute the total with its own distinct count over the coarser grain.
- **Using UTC day boundaries for a local business.** Trades near midnight move to the wrong day. Instead, define the business time zone once. Use it in every layer.
- **Choosing streaming because it sounds modern.** A daily report does not need seconds of freshness. Streaming adds state and on-call cost. Instead, write down the freshness need first. Then pick the cheapest system that meets it.
- **Rebuilding a warehouse table with an append-only job.** A retry duplicates rows. Instead, make each load idempotent. For example, rebuild a partition in one transaction.
- **Ignoring late events in a stream.** Windows close, late events are dropped, and the numbers drift from the batch version. Instead, set allowed lateness on purpose. Count the dropped events. Reconcile with a batch rebuild.
- **Treating a replica as a free analytics engine.** Long queries on a replica can cancel or delay replay. `hot_standby_feedback` moves the bloat to the primary. Instead, learn the replica settings. Keep heavy scans off the replica.

## What you can skip

- **Lambda versus Kappa history.** Keep one paragraph of comparison. The interview asks which architecture you would pick for a use case. It does not ask who proposed which name first.
- **Engine internals of a specific streaming framework.** Knowing the window and watermark model is enough for this node. Operator-level tuning belongs to a later streaming lesson.
- **Vendor-specific warehouse pricing.** Cost differs by vendor and changes often. Compare cost drivers instead: storage, compute and always-on state. Do not compare prices.
- **Columnar file format byte layouts.** Know the ideas: column chunks, statistics and compression. Skip the bit-level format.

## References

- [PostgreSQL current documentation: MVCC](https://www.postgresql.org/docs/current/mvcc.html)
- [PostgreSQL current documentation: Hot standby](https://www.postgresql.org/docs/current/hot-standby.html)
- [PostgreSQL current documentation: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Apache Kafka Streams documentation](https://kafka.apache.org/documentation/streams/)
- [Debezium documentation](https://debezium.io/documentation/)
