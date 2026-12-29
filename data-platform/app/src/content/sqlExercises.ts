import type { SqlExercise } from '../types'

export const sqlExercises: SqlExercise[] = [
  {
    id: 'sql-01',
    title: 'Trade count and volume per instrument',
    topic: 'JOIN and GROUP BY',
    difficulty: 'easy',
    prompt: 'For every instrument that has trades, return `symbol`, `trade_count` and `notional` (sum of qty × price, rounded to 2 decimals). Order by `notional` descending.',
    hint: 'Join trades to instruments on instrument_id, then GROUP BY symbol. ROUND(SUM(qty * price), 2).',
    solution: `SELECT i.symbol,
       COUNT(*) AS trade_count,
       ROUND(SUM(t.qty * t.price), 2) AS notional
FROM trades t
JOIN instruments i ON i.id = t.instrument_id
GROUP BY i.symbol
ORDER BY notional DESC;`,
    ordered: true,
    explanation: 'An inner join keeps only instruments with trades. Grouping by symbol is safe because symbol is unique. Notional mixes TRY and USD here; in a real report you would convert to one currency first, which is a good point to raise in an interview.',
  },
  {
    id: 'sql-02',
    title: 'Users who never traded',
    topic: 'Anti-join',
    difficulty: 'easy',
    prompt: 'Return the `id` and `country` of users who have no trade on any of their accounts. Order by `id`.',
    hint: 'Use NOT EXISTS with a subquery that joins accounts and trades for the outer user.',
    solution: `SELECT u.id, u.country
FROM users u
WHERE NOT EXISTS (
  SELECT 1
  FROM accounts a
  JOIN trades t ON t.account_id = a.id
  WHERE a.user_id = u.id
)
ORDER BY u.id;`,
    ordered: true,
    explanation: 'NOT EXISTS is the clearest anti-join and handles NULLs correctly. `NOT IN (subquery)` returns no rows at all if the subquery yields a NULL, which is a classic interview trap. A LEFT JOIN … WHERE t.id IS NULL also works.',
  },
  {
    id: 'sql-03',
    title: 'Daily completed deposits',
    topic: 'Filtering and date truncation',
    difficulty: 'easy',
    prompt: 'For November 2026 (Istanbul time), return one row per day with completed deposits: `day` (date) and `total` (sum of amount). Order by `day`.',
    hint: "Convert with created_at AT TIME ZONE 'Europe/Istanbul' before casting to date. Filter status = 'completed'.",
    solution: `SELECT (created_at AT TIME ZONE 'Europe/Istanbul')::date AS day,
       SUM(amount) AS total
FROM deposits
WHERE status = 'completed'
  AND created_at >= timestamptz '2026-11-01 00:00 Europe/Istanbul'
  AND created_at <  timestamptz '2026-12-01 00:00 Europe/Istanbul'
GROUP BY day
ORDER BY day;`,
    ordered: true,
    explanation: 'Filter on the raw timestamptz column with a half-open range so an index on created_at stays usable, then bucket by the local date. Bucketing in UTC would move late-evening Istanbul deposits to the wrong day.',
  },
  {
    id: 'sql-04',
    title: 'Running balance of deposits per account',
    topic: 'Window functions: running total',
    difficulty: 'medium',
    prompt: 'For account 7, list completed deposits with `id`, `created_at`, `amount` and `running_total` (cumulative sum by created_at, ties broken by id). Order by `created_at`, `id`.',
    hint: 'SUM(amount) OVER (ORDER BY created_at, id).',
    solution: `SELECT id, created_at, amount,
       SUM(amount) OVER (ORDER BY created_at, id) AS running_total
FROM deposits
WHERE account_id = 7 AND status = 'completed'
ORDER BY created_at, id;`,
    ordered: true,
    explanation: 'With ORDER BY in the window, the default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. With RANGE, rows that tie on the ORDER BY key share one total. Adding id to the ordering makes every row unique, so the running total is deterministic.',
  },
  {
    id: 'sql-05',
    title: 'Latest trade per account',
    topic: 'Window functions: ROW_NUMBER',
    difficulty: 'medium',
    prompt: 'For each account with trades, return its most recent trade: `account_id`, `trade_id`, `executed_at`. If two trades share the latest time, pick the higher id. Order by `account_id`.',
    hint: 'ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY executed_at DESC, id DESC) and keep rn = 1. DISTINCT ON is the PostgreSQL shortcut.',
    solution: `SELECT account_id, id AS trade_id, executed_at
FROM (
  SELECT t.*, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY executed_at DESC, id DESC) AS rn
  FROM trades t
) x
WHERE rn = 1
ORDER BY account_id;`,
    ordered: true,
    explanation: 'Top-1-per-group is one of the most common interview SQL tasks. The tie-breaker is required for a deterministic answer. `SELECT DISTINCT ON (account_id) … ORDER BY account_id, executed_at DESC, id DESC` gives the same result in PostgreSQL, and the index on (account_id, executed_at) helps both.',
  },
  {
    id: 'sql-06',
    title: 'Deduplicate at-least-once trades',
    topic: 'Deduplication by idempotency key',
    difficulty: 'medium',
    prompt: 'Some trades were delivered twice: same `idempotency_key`, a later `executed_at` and a different `id`. Return every idempotency key that appears more than once with `idempotency_key`, `copies`, `first_id` (the lowest id). Order by `first_id`.',
    hint: 'GROUP BY idempotency_key HAVING COUNT(*) > 1. MIN(id) gives the first copy.',
    solution: `SELECT idempotency_key, COUNT(*) AS copies, MIN(id) AS first_id
FROM trades
GROUP BY idempotency_key
HAVING COUNT(*) > 1
ORDER BY first_id;`,
    ordered: true,
    explanation: 'Duplicates like these come from at-least-once delivery: a consumer that crashes after writing and before committing its offset processes the message again. The durable fix is a UNIQUE constraint on idempotency_key with INSERT … ON CONFLICT DO NOTHING, so the duplicate never lands.',
  },
  {
    id: 'sql-07',
    title: 'Net position per account and instrument',
    topic: 'Conditional aggregation',
    difficulty: 'medium',
    prompt: 'Using trades deduplicated by idempotency key (keep the lowest id), compute the net quantity per account and instrument: buys add qty, sells subtract qty. Return `account_id`, `symbol`, `net_qty` for account 1003 only, where net_qty <> 0. Order by `symbol`.',
    hint: 'First a CTE with DISTINCT ON (idempotency_key) ordered by id. Then SUM(CASE WHEN side = \'buy\' THEN qty ELSE -qty END).',
    solution: `WITH dedup AS (
  SELECT DISTINCT ON (idempotency_key) *
  FROM trades
  ORDER BY idempotency_key, id
)
SELECT d.account_id, i.symbol,
       SUM(CASE WHEN d.side = 'buy' THEN d.qty ELSE -d.qty END) AS net_qty
FROM dedup d
JOIN instruments i ON i.id = d.instrument_id
WHERE d.account_id = 1003
GROUP BY d.account_id, i.symbol
HAVING SUM(CASE WHEN d.side = 'buy' THEN d.qty ELSE -d.qty END) <> 0
ORDER BY i.symbol;`,
    ordered: true,
    explanation: 'Conditional aggregation turns a signed event log into a state. Dedup must happen before aggregation; otherwise every duplicate doubles a position. In a streaming system the same logic is a KTable aggregate keyed by (account, instrument).',
  },
  {
    id: 'sql-08',
    title: 'Day-over-day price change',
    topic: 'Window functions: LAG',
    difficulty: 'medium',
    prompt: 'For BTC, return each daily tick with `ts`, `price`, `prev_price` and `pct_change` (percentage vs previous day, rounded to 2 decimals; NULL for the first day). Order by `ts`.',
    hint: 'LAG(price) OVER (ORDER BY ts). Use NULLIF to avoid division by zero.',
    solution: `SELECT p.ts, p.price,
       LAG(p.price) OVER (ORDER BY p.ts) AS prev_price,
       ROUND(100 * (p.price - LAG(p.price) OVER (ORDER BY p.ts)) / NULLIF(LAG(p.price) OVER (ORDER BY p.ts), 0), 2) AS pct_change
FROM price_ticks p
JOIN instruments i ON i.id = p.instrument_id
WHERE i.symbol = 'BTC'
ORDER BY p.ts;`,
    ordered: true,
    explanation: 'LAG reads the previous row in the window order without a self-join. The first row has no predecessor, so LAG returns NULL and the arithmetic stays NULL. A named WINDOW clause (WINDOW w AS (ORDER BY ts)) avoids repeating the definition.',
  },
  {
    id: 'sql-09',
    title: 'Seven-day moving average',
    topic: 'Window frames',
    difficulty: 'medium',
    prompt: 'For THYAO, return `ts`, `price` and `ma7`: the average of the current and six previous daily prices, rounded to 2 decimals. Order by `ts`.',
    hint: 'AVG(price) OVER (ORDER BY ts ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).',
    solution: `SELECT p.ts, p.price,
       ROUND(AVG(p.price) OVER (ORDER BY p.ts ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS ma7
FROM price_ticks p
JOIN instruments i ON i.id = p.instrument_id
WHERE i.symbol = 'THYAO'
ORDER BY p.ts;`,
    ordered: true,
    explanation: 'ROWS counts physical rows. That is right only when there is exactly one row per day. With gaps in the data, `RANGE BETWEEN interval \'6 days\' PRECEDING AND CURRENT ROW` uses the time distance instead. The first six rows average fewer than seven values; say so when you present such a metric.',
  },
  {
    id: 'sql-10',
    title: 'Top 3 accounts by notional per instrument',
    topic: 'Ranking within groups',
    difficulty: 'medium',
    prompt: 'For each instrument, return the top 3 accounts by traded notional (qty × price): `symbol`, `account_id`, `notional` (2 decimals), `rnk`. Use DENSE_RANK so ties share a rank. Order by `symbol`, `rnk`, `account_id`.',
    hint: 'Aggregate per (instrument, account) in a CTE, then DENSE_RANK() OVER (PARTITION BY instrument ORDER BY notional DESC).',
    solution: `WITH per_account AS (
  SELECT instrument_id, account_id, ROUND(SUM(qty * price), 2) AS notional
  FROM trades
  GROUP BY instrument_id, account_id
), ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY instrument_id ORDER BY notional DESC) AS rnk
  FROM per_account
)
SELECT i.symbol, r.account_id, r.notional, r.rnk
FROM ranked r
JOIN instruments i ON i.id = r.instrument_id
WHERE r.rnk <= 3
ORDER BY i.symbol, r.rnk, r.account_id;`,
    ordered: true,
    explanation: 'Window functions run after GROUP BY, so aggregate first and rank second. ROW_NUMBER, RANK and DENSE_RANK differ only on ties: 1,2,3 versus 1,1,3 versus 1,1,2. Interviewers often ask which one matches the business rule.',
  },
  {
    id: 'sql-11',
    title: 'Monthly signup cohorts and first-trade conversion',
    topic: 'Cohort analysis',
    difficulty: 'hard',
    prompt: 'Group users by signup month (Istanbul time). For each month return `cohort` (first day of month as date), `users`, `traded` (users with at least one trade) and `conversion_pct` (2 decimals). Order by `cohort`.',
    hint: 'A CTE with each user\'s cohort month and a boolean "has trade" from EXISTS. Then aggregate with COUNT(*) FILTER (WHERE has_trade).',
    solution: `WITH u AS (
  SELECT u.id,
         date_trunc('month', u.created_at AT TIME ZONE 'Europe/Istanbul')::date AS cohort,
         EXISTS (
           SELECT 1 FROM accounts a JOIN trades t ON t.account_id = a.id WHERE a.user_id = u.id
         ) AS has_trade
  FROM users u
)
SELECT cohort,
       COUNT(*) AS users,
       COUNT(*) FILTER (WHERE has_trade) AS traded,
       ROUND(100.0 * COUNT(*) FILTER (WHERE has_trade) / COUNT(*), 2) AS conversion_pct
FROM u
GROUP BY cohort
ORDER BY cohort;`,
    ordered: true,
    explanation: 'FILTER is the PostgreSQL way to count a subset inside one aggregation; SUM(CASE …) is the portable form. Multiply by 100.0 before dividing, because integer division would truncate to 0.',
  },
  {
    id: 'sql-12',
    title: 'Sessionize app events',
    topic: 'Gaps and islands',
    difficulty: 'hard',
    prompt: 'A session ends after more than 30 minutes without events. For user 5, return one row per session: `session_no` (1, 2, …), `started_at`, `ended_at`, `events`. Order by `session_no`.',
    hint: 'LAG(ts) per user. Mark a new session when the gap is NULL or > 30 minutes. A running SUM of that flag numbers the sessions.',
    solution: `WITH e AS (
  SELECT ts,
         CASE WHEN LAG(ts) OVER (ORDER BY ts, id) IS NULL
                OR ts - LAG(ts) OVER (ORDER BY ts, id) > interval '30 minutes'
              THEN 1 ELSE 0 END AS new_session
  FROM app_events
  WHERE user_id = 5
), s AS (
  SELECT ts, SUM(new_session) OVER (ORDER BY ts ROWS UNBOUNDED PRECEDING) AS session_no
  FROM e
)
SELECT session_no, MIN(ts) AS started_at, MAX(ts) AS ended_at, COUNT(*) AS events
FROM s
GROUP BY session_no
ORDER BY session_no;`,
    ordered: true,
    explanation: 'Gaps and islands: flag the start of each island, then a running sum of the flags gives every row its island number. Kafka Streams session windows (SessionWindows with an inactivity gap) compute the same thing continuously and merge sessions when late events bridge a gap.',
  },
  {
    id: 'sql-13',
    title: 'Outbox lag',
    topic: 'Operational SQL',
    difficulty: 'medium',
    prompt: 'From the outbox table return `published` (count with published_at), `unpublished`, `max_lag_seconds` (largest published_at − created_at, in seconds, as an integer) and `oldest_unpublished` (created_at of the oldest unpublished row).',
    hint: 'COUNT(*) FILTER, EXTRACT(EPOCH FROM …)::int, MIN(created_at) FILTER (WHERE published_at IS NULL).',
    solution: `SELECT COUNT(*) FILTER (WHERE published_at IS NOT NULL) AS published,
       COUNT(*) FILTER (WHERE published_at IS NULL) AS unpublished,
       MAX(EXTRACT(EPOCH FROM published_at - created_at))::int AS max_lag_seconds,
       MIN(created_at) FILTER (WHERE published_at IS NULL) AS oldest_unpublished
FROM outbox;`,
    ordered: false,
    explanation: 'This is the shape of a health query for a polling-publisher outbox. The age of the oldest unpublished row is the alert signal: a growing value means the relay is stuck. With Debezium the equivalent signal is connector lag, and rows are usually deleted right after insert.',
  },
  {
    id: 'sql-14',
    title: 'Keyset pagination',
    topic: 'Pagination',
    difficulty: 'medium',
    prompt: 'Return the page of 20 trades for account 7 that comes right after the 20th trade of the account in time order (the cursor is the executed_at and id of that trade). Use a keyset condition, not OFFSET. Columns: `id`, `executed_at`. Order by `executed_at`, `id`.',
    hint: 'Find the cursor with a subquery (ORDER BY executed_at, id OFFSET 19 LIMIT 1) for the exercise. Then WHERE (executed_at, id) > (cursor_ts, cursor_id).',
    solution: `WITH cursor_row AS (
  SELECT executed_at, id FROM trades WHERE account_id = 7 ORDER BY executed_at, id OFFSET 19 LIMIT 1
)
SELECT t.id, t.executed_at
FROM trades t, cursor_row c
WHERE t.account_id = 7
  AND (t.executed_at, t.id) > (c.executed_at, c.id)
ORDER BY t.executed_at, t.id
LIMIT 20;`,
    ordered: true,
    explanation: 'The row-value comparison (a, b) > (x, y) is lexicographic and matches the sort order, so the index on (account_id, executed_at) can seek straight to the cursor. OFFSET reads and discards every skipped row, so deep pages get slower as OFFSET grows. In an app the client sends the last (executed_at, id) it saw; the OFFSET in the CTE is only here to build a cursor.',
  },
  {
    id: 'sql-15',
    title: 'JSONB: events per instrument and platform',
    topic: 'JSONB',
    difficulty: 'easy',
    prompt: "Count `view_instrument` events by `payload->>'instrument'` and `payload->>'platform'`. Return `instrument`, `platform`, `views`. Order by `views` descending, then `instrument`, `platform`.",
    hint: "The ->> operator returns text. Group by both extracted fields.",
    solution: `SELECT payload->>'instrument' AS instrument,
       payload->>'platform' AS platform,
       COUNT(*) AS views
FROM app_events
WHERE event_type = 'view_instrument'
GROUP BY 1, 2
ORDER BY views DESC, instrument, platform;`,
    ordered: true,
    explanation: "-> returns jsonb, ->> returns text. A GIN index on payload helps containment queries (payload @> '{\"platform\":\"ios\"}'), while a B-tree expression index on (payload->>'instrument') helps equality on one key. Support systems often store conversation data this way.",
  },
  {
    id: 'sql-16',
    title: 'Funnel: open → view → order',
    topic: 'Funnel analysis',
    difficulty: 'hard',
    prompt: 'For each user, find whether they had `app_open`, then a later `view_instrument`, then a later `submit_order` (order matters). Return totals: `opened`, `viewed_after_open`, `ordered_after_view`.',
    hint: 'Per user: MIN(ts) of app_open; the first view after that; the first submit after that view. Then count non-NULL values.',
    solution: `WITH o AS (
  SELECT user_id, MIN(ts) AS open_ts FROM app_events WHERE event_type = 'app_open' GROUP BY user_id
), v AS (
  SELECT o.user_id, o.open_ts, MIN(e.ts) AS view_ts
  FROM o LEFT JOIN app_events e ON e.user_id = o.user_id AND e.event_type = 'view_instrument' AND e.ts > o.open_ts
  GROUP BY o.user_id, o.open_ts
), s AS (
  SELECT v.user_id, v.view_ts, MIN(e.ts) AS submit_ts
  FROM v LEFT JOIN app_events e ON e.user_id = v.user_id AND e.event_type = 'submit_order' AND e.ts > v.view_ts
  GROUP BY v.user_id, v.view_ts
)
SELECT COUNT(*) AS opened,
       COUNT(view_ts) AS viewed_after_open,
       COUNT(submit_ts) AS ordered_after_view
FROM s;`,
    ordered: false,
    explanation: 'Each step anchors on the earliest qualifying timestamp of the previous step. LEFT JOIN keeps users who drop out, and COUNT(column) skips NULLs. Analytical warehouses offer window-funnel functions for this; the plain SQL version shows you understand the logic.',
  },
  {
    id: 'sql-17',
    title: 'Read a query plan',
    topic: 'EXPLAIN',
    difficulty: 'medium',
    prompt: 'Run `EXPLAIN` on a query that fetches trades for account 7 in November 2026, and on one that filters trades only by `instrument_id = 3`. Which one uses `trades_account_time`? For the exercise, return the plan of the first query.',
    hint: 'EXPLAIN SELECT * FROM trades WHERE account_id = 7 AND executed_at >= … AND executed_at < …',
    solution: `EXPLAIN
SELECT *
FROM trades
WHERE account_id = 7
  AND executed_at >= timestamptz '2026-11-01 00:00+03'
  AND executed_at <  timestamptz '2026-12-01 00:00+03';`,
    ordered: false,
    explanation: 'The composite index (account_id, executed_at) serves an equality on the leading column plus a range on the second column: expect an Index Scan or Bitmap Index Scan on trades_account_time. A filter only on instrument_id cannot use that index and becomes a Seq Scan. With 3 000 rows the planner may still prefer a Seq Scan for wide ranges; plans depend on statistics, not only on indexes. The result check here compares the plan text, so run EXPLAIN without ANALYZE.',
  },
  {
    id: 'sql-18',
    title: 'Idempotent upsert of a daily aggregate',
    topic: 'INSERT … ON CONFLICT',
    difficulty: 'hard',
    prompt: 'Create a table `daily_volume(day date, instrument_id int, notional numeric, PRIMARY KEY (day, instrument_id))`. Load it from deduplicated trades with an upsert that can run twice without changing the result. Finish with a SELECT of `day`, `instrument_id`, `notional` for instrument 6 ordered by `day`.',
    hint: 'INSERT … SELECT … ON CONFLICT (day, instrument_id) DO UPDATE SET notional = EXCLUDED.notional. Run the whole script twice; the final SELECT must not change.',
    solution: `CREATE TABLE IF NOT EXISTS daily_volume (
  day date NOT NULL,
  instrument_id int NOT NULL,
  notional numeric NOT NULL,
  PRIMARY KEY (day, instrument_id)
);

INSERT INTO daily_volume (day, instrument_id, notional)
SELECT (executed_at AT TIME ZONE 'Europe/Istanbul')::date, instrument_id, ROUND(SUM(qty * price), 2)
FROM (SELECT DISTINCT ON (idempotency_key) * FROM trades ORDER BY idempotency_key, id) d
GROUP BY 1, 2
ON CONFLICT (day, instrument_id) DO UPDATE SET notional = EXCLUDED.notional;

SELECT day, instrument_id, notional FROM daily_volume WHERE instrument_id = 6 ORDER BY day;`,
    ordered: true,
    explanation: 'Overwrite semantics (SET notional = EXCLUDED.notional) make the load idempotent: a retry or a backfill recomputes the same value. Additive semantics (notional = daily_volume.notional + EXCLUDED.notional) double-count on every retry. Batch jobs that may rerun should overwrite a whole partition or key range.',
  },
]
