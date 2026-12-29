> [!SUMMARY] In 60 seconds
>
> - An index helps when its first columns match the filter and the sort, in the same order.
> - Read EXPLAIN ANALYZE by comparing estimated and actual rows at each node. Then name the slow node.
> - Keyset pagination starts from the last row you saw. So a deep page costs about the same as the first page.
> - MVCC keeps old row versions while a snapshot is open. A long transaction blocks VACUUM, so the table grows.
> - WAL feeds replication. An unused logical slot keeps WAL until the disk is full.

## Overview

PostgreSQL is a common source of change-data-capture flows. Change-data-capture (CDC) means reading each database change and sending it on. The write-ahead log (WAL) holds those changes, and it is the same log that Debezium reads. The planner is the part of PostgreSQL that chooses how a query runs. Its choices make a query fast or slow, and they decide whether a nightly batch finishes.

This lesson covers the PostgreSQL parts that a data platform engineer must explain from the start. These are: B-tree indexes and column order in composite indexes, covering and partial indexes, reading EXPLAIN ANALYZE, keyset pagination, MVCC and vacuum, isolation levels, row locks, deadlocks, and WAL with logical replication.

The goal is simple. You should be able to debug a slow query. You should choose an index for a reason, explain what a transaction can see, and explain how a replication slot can fill a disk. This lesson does not cover vacuum tuning settings, planner cost constants or partitioning internals. It says so where it matters.

By the end, you can:

- Read an EXPLAIN ANALYZE plan and name the slow node
- Choose a composite index for a query and explain the column order
- Explain MVCC, and the difference between READ COMMITTED, REPEATABLE READ and SERIALIZABLE
- Explain why OFFSET is slow, and write keyset pagination, including the multi-column form
- Explain WAL, logical decoding and replication slots, and monitor the slot that keeps WAL

## Engineering context

A fintech database has two jobs. They often pull against each other. Operational queries must be fast. They must never block a payment. Analytical and integration jobs read large parts of the data. They must not slow the operational work. Most problems in this lesson happen where these two jobs collide.

A user list endpoint reads page 5000 with OFFSET. It reads and throws away 4999 pages first. Its cost grows with every page. A nightly batch scans the users table for an export. It can hold a snapshot (a fixed view of the data) for hours. That keeps old row versions alive, and the table becomes bloated (full of unused space). A payout worker takes a queue row with a plain SELECT. When two workers run, they can process the same payment twice. A Debezium connector (a tool that reads changes) can stop reading. Then its replication slot keeps WAL. The disk fills up while the database is still running. Each problem has a PostgreSQL mechanism behind it. Each also has a standard fix.

## Technical deep dive

### Composite index column order

A B-tree index is a sorted tree of keys. A key is the value the index sorts on. A lookup needs only a few page reads. An ordered scan returns rows in key order, so it can skip a sort. A composite index has more than one column. It sorts on the first column. Then it sorts on the second column, for rows with the same first value. And so on.

The rule is the leftmost prefix. It means the index works from the first column. An index on `(user_id, created_at)` helps with a filter on `user_id` alone. It also helps with `user_id` plus a range on `created_at`. It helps with an `ORDER BY created_at` for one user. It does not help a filter on `created_at` alone. The exception is PostgreSQL 18 and later. There, a skip scan can use the index without the first column. Do not rely on that in a design. The usual order is equal-match columns first. Then comes the one range column. A later column can still filter rows. But it cannot narrow the search the way the first column does.

```sql
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at);

-- Uses the index for the seek on user_id and the range on created_at,
-- and returns rows already in created_at order, so no Sort node appears.
SELECT id, created_at
FROM orders
WHERE user_id = 42
  AND created_at >= now() - interval '30 days'
ORDER BY created_at;
```

If the query filtered on `created_at` alone, the index would need `created_at` first. Put the most selective equality column first. The most selective column matches the fewest rows. Do that only when the workload always filters on it. A wrong order does not give wrong results. But the planner may fall back to a full scan or read a larger part of the index.

> [!ANALOGY] Think of it like
>
> A composite index works like a phone book sorted by last name, then first name. Finding everyone with one last name is quick. Finding by first name alone means reading the whole book. The analogy breaks because a person can skim a phone book. The planner can scan an index on a later column with a filter.

> [!KEY] Key idea
>
> Put the equal-match columns first. Then put the one range or sort column, so the index can jump straight to the rows.

### Covering and partial indexes

An index stores the key and a pointer to the heap row. The heap is the table's main storage of rows. A query that needs a column not in the index must visit the heap. A covering index stores extra columns in `INCLUDE`. So the query can be answered from the index alone. PostgreSQL then uses an Index Only Scan. It still checks the visibility map. That map records which pages have no old row versions. So vacuum affects how often the heap is skipped.

A partial index covers only the rows that match a `WHERE` condition. A predicate is the condition in a WHERE clause. The index is small and fast when the query has the same condition. The planner uses it only when the query's condition implies the index's condition. That means the query's condition must guarantee the index's condition.

```sql
-- Covering: the query reads user_id and returns qty and price from the index.
CREATE INDEX orders_user_cover ON orders (user_id) INCLUDE (qty, price);

-- Partial: only open orders are indexed, so the index stays small.
CREATE INDEX orders_open_user_idx ON orders (user_id) WHERE status = 'open';

SELECT qty, price FROM orders WHERE user_id = 42;
SELECT id FROM orders WHERE user_id = 42 AND status = 'open';
```

A common mistake is to write `status <> 'filled'` in the query. The index says `status = 'open'`. The planner cannot prove the link between them. So it ignores the partial index.

> [!WARNING] Watch out
>
> The planner uses a partial index only when the query's condition proves the index's condition. Writing `status <> 'filled'` against an index on `status = 'open'` makes the planner ignore it.

> [!KEY] Key idea
>
> A covering index answers a query from the index alone, and a partial index stays small because it holds only the matching rows.

### Reading EXPLAIN ANALYZE

`EXPLAIN` shows the plan the planner chose, with its estimated cost. `EXPLAIN (ANALYZE, BUFFERS)` runs the query. It adds the actual time, the actual row counts and the number of 8 kB buffers. A buffer is a block of 8 kB data. The number counts buffers read from cache (`hit`) or from disk (`read`). Always compare the estimated rows with the actual rows. A large gap means the planner chose its plan using wrong statistics. Statistics are the numbers PostgreSQL keeps about each table.

The plan below has the shape you will see for the query above. The numbers are examples, not a real measurement.

```text
Index Scan using orders_user_created_idx on orders
  (cost=0.43..18.90 rows=12 width=16) (actual time=0.031..0.084 rows=9 loops=1)
  Index Cond: ((user_id = 42) AND (created_at >= (now() - '30 days'::interval)))
  Buffers: shared hit=7
```

The node names mean these things. A node is one step in the plan.

- **Seq Scan** reads the whole table. It is correct and cheap for small tables. It is also fine when a query needs most rows. It is a warning sign for a large table with a selective filter (one that matches few rows).
- **Index Scan** walks the index. It fetches each heap row. It is good for a few rows.
- **Index Only Scan** answers from the index alone. It is the best choice, if the visibility map marks the pages as all-visible.
- **Bitmap Index Scan** and **Bitmap Heap Scan** first collect the matching positions. Then they read the heap in page order. They suit medium row counts.
- **Nested Loop** runs the inner side once for each outer row. The outer side is the first input. It is fast when the outer side is small and the inner side has an index. It is slow when the estimate is wrong and the outer side is large.
- **Hash Join** builds a hash table (a fast lookup table) on one side. It checks the other side against it. It suits large unsorted inputs with an equality join.
- **Merge Join** needs both inputs sorted on the join key. The join key is the column used to match rows. It suits large sorted inputs.
- **Sort** is expensive when it spills to disk. EXPLAIN shows a spill as an external merge.

When a node has `rows=1` in the estimate and `rows=50000` in the actual output, the statistics are out of date. Or the filter is hard to estimate. Run `ANALYZE` on the table first. Then look at the plan again.

```mermaid
flowchart LR
  E["Estimated rows far below actual"] --> A["Run ANALYZE on the table"]
  A --> P["Read the plan again"]
```

*A large gap between estimated and actual rows points to out-of-date statistics.*

> [!KEY] Key idea
>
> Compare estimated and actual rows at every node. Look first at the node with the largest gap.

### Keyset pagination and OFFSET cost

OFFSET asks the database to make the first N rows, then throw them away. Page 5000 with a page size of 100 reads 500 000 rows to return 100 rows. The cost grows with the page number. Also, when other users insert or delete rows at the same time, OFFSET can return duplicate rows or skip rows, because the rows shift.

> [!WARNING] Watch out
>
> OFFSET is not only slow. If rows are inserted or deleted between pages, the same query can return duplicates or skip rows.

Keyset pagination remembers the last key it returned. A key is the value the sort uses. It then seeks (jumps directly) to the next one. The index does the seek, so each page costs about the same. A nightly batch shows this problem. For example, at an OFFSET of 280000 each page reads and throws away 280000 rows.

> [!ANALOGY] Think of it like
>
> Keyset pagination works like a bookmark in a book. You remember the last line you read. Then you continue from there. So page 5000 costs the same as page 1. The analogy breaks because a bookmark stays in place when the book changes. A keyset cursor must match the sort order exactly.

For a sort on more than one column, the cursor needs every sort column. The comparison must use a row value. A row value compares several columns together. The row-value comparison `(created_at, id) < ($1, $2)` means "earlier in the combined order". A two-column keyset needs exactly that. Writing `created_at < $1 OR (created_at = $1 AND id < $2)` gives the same result. But the OR form is harder for the planner to turn into one index range. So use the row form.

```sql
-- Keyset page in descending order; the cursor is the last row of the previous page.
SELECT id, created_at, country
FROM users
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 500;
```

The index must match the order. An index on `(created_at, id)` can be read backward for `ORDER BY created_at DESC, id DESC`. Always add a unique column to the sort. A unique column holds no repeated values. This tiebreaker breaks ties between equal values. If two users share a `created_at`, the page edge would be unclear.

> [!KEY] Key idea
>
> Use a row-value comparison with a unique tiebreaker, and make the index match the sort order.

### MVCC, tuple visibility and vacuum

PostgreSQL does not overwrite a row when it updates it. MVCC means multi-version concurrency control. An UPDATE writes a new version of the row. It marks the old version as no longer current. Each row version has two system columns. `xmin` is the transaction that created it. `xmax` is the transaction that deleted or locked it. `xmax` is zero when nothing has. A snapshot is the set of changes a transaction can see. A transaction sees a version when the creating transaction is committed and visible to its snapshot. No visible transaction has deleted it.

```sql
SELECT xmin, xmax, id, status FROM orders WHERE id = 100;
```

Old versions become dead tuples when no snapshot can see them. A tuple is one stored version of a row. VACUUM reclaims their space. It also updates the visibility map. Autovacuum runs VACUUM in the background. A long-running transaction holds an old snapshot. So VACUUM cannot remove versions that snapshot might still need. The tables then grow. The nightly batch over the users table is the kind of job that can do this, if it stays open for hours.

```mermaid
flowchart LR
  U["UPDATE writes a new version"] --> O["Old version marked dead"]
  O --> S{"Any snapshot still needs it?"}
  S -->|"Yes"| K["Old version stays"]
  S -->|"No"| V["VACUUM reclaims space"]
```

*An old version is cleaned up only when no open snapshot can see it.*

> [!ANALOGY] Think of it like
>
> MVCC works like the version history of a shared document. An edit adds a new version. Anyone who opened the old version still sees it. The analogy breaks because document history does not grow without limit. But dead tuples stay until VACUUM can prove that no snapshot needs them.

```sql
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
WHERE relname = 'orders';
```

A rising `n_dead_tup` with an old `last_autovacuum` points to a blocked vacuum. `n_dead_tup` counts dead tuples. The usual cause is a long transaction. Find it with `pg_stat_activity` (a view of running sessions). Look at `xact_start`.

> [!KEY] Key idea
>
> An open transaction keeps old row versions alive, so it blocks VACUUM and the table grows.

### Isolation levels and anomalies

PostgreSQL has three isolation levels that matter here. An isolation level sets what a transaction can see from other transactions. READ UNCOMMITTED behaves like READ COMMITTED. PostgreSQL never returns data that is not committed yet.

- **READ COMMITTED** is the default. Each statement sees the data committed before that statement started.
- **REPEATABLE READ** takes one snapshot at the first statement of the transaction. Every statement in that transaction uses the same snapshot.
- **SERIALIZABLE** behaves as if transactions ran one after another. PostgreSQL uses Serializable Snapshot Isolation for this. It detects dangerous patterns. It then aborts one transaction with a serialization failure. The application must retry that transaction.

| Anomaly | READ COMMITTED | REPEATABLE READ | SERIALIZABLE |
|---|---|---|---|
| Dirty read | Never | Never | Never |
| Non-repeatable read | Possible | Prevented | Prevented |
| Phantom read | Possible | Prevented in PostgreSQL | Prevented |
| Lost update | Possible without row locks | Aborted with a serialization failure | Aborted with a serialization failure |
| Write skew | Possible | Possible | Prevented, one side aborts |

Write skew is the anomaly to name in an interview. An anomaly is a wrong result that concurrent work can cause. In write skew, two transactions each read a set of rows. Each checks a rule, such as "at least one doctor on call". Then each updates a different row. Neither sees the other's write, so the rule breaks. Only SERIALIZABLE, or an explicit lock on the rows the rule reads, prevents it.

> [!INTERVIEW] In the interview
>
> When asked about isolation levels, a strong answer names write skew. Say which level or lock prevents it. Say that REPEATABLE READ still allows write skew. Mention that under SERIALIZABLE, the application must retry the aborted transaction.

> [!KEY] Key idea
>
> Each isolation level trades some anomalies for more concurrent work. Write skew still happens under REPEATABLE READ.

### Row locks, SKIP LOCKED and deadlocks

`SELECT ... FOR UPDATE` locks the selected rows until the transaction ends. Another writer must wait or fail. `FOR NO KEY UPDATE` is a weaker lock. It lets foreign-key checks proceed. A foreign key is a link to a row in another table. `NOWAIT` fails at once instead of waiting. `SKIP LOCKED` returns only the rows that are not locked. So a table becomes a work queue. Each worker takes the next free batch. It skips the rows that another worker holds.

A deadlock happens when two transactions each hold a lock that the other needs. PostgreSQL detects it after `deadlock_timeout` (1 second by default). It aborts one transaction with SQLSTATE 40P01. SQLSTATE is the error code. The application then retries that transaction. The standard fix is a consistent lock order. Every transaction locks rows in the same order, usually by primary key. A primary key is the unique id of a row.

| Time | Transaction A | Transaction B |
|---|---|---|
| t1 | UPDATE accounts SET balance = balance - 10 WHERE id = 1 | |
| t2 | | UPDATE accounts SET balance = balance - 5 WHERE id = 2 |
| t3 | UPDATE accounts SET balance = balance + 10 WHERE id = 2 (waits for B) | |
| t4 | | UPDATE accounts SET balance = balance + 5 WHERE id = 1 (waits for A, deadlock) |

If both transfers order their rows by id, both lock account 1 before account 2. That removes the cycle.

```mermaid
sequenceDiagram
  participant A as Transaction A
  participant B as Transaction B
  A->>B: needs account 2 held by B
  B->>A: needs account 1 held by A
```

*Each transaction waits for a lock the other one holds.*

> [!KEY] Key idea
>
> Lock rows in one consistent order, and let the aborted transaction retry.

### WAL, logical decoding and replication slots

The write-ahead log (WAL) is a sequence of records. Each record describes one change. A commit does not write the data pages right away. It makes sure the WAL records reach the disk. The data pages are written later. After a crash, PostgreSQL replays the WAL from the last checkpoint. A checkpoint is a saved point where data pages are fully written. Replay means running the recorded changes again. That is durability: committed changes survive a crash.

The same log feeds replication. Replication copies changes to another system. `wal_level` decides how much detail the WAL keeps. `logical` adds the information needed to decode row changes. Debezium needs that. Logical decoding turns WAL records into row-level change events. It uses an output plugin for this. The built-in plugin `pgoutput` is the one Debezium uses. A publication tells PostgreSQL which tables and operations to expose.

A replication slot is a record on the server. It shows how far a consumer has read. A consumer is the program that reads the changes, such as the connector. PostgreSQL keeps every WAL segment that the slot still needs. This happens even if the consumer is offline. That protects the consumer from losing changes. It also has a cost. If the connector stops and the slot stays, WAL builds up until the disk is full. Since PostgreSQL 13, `max_slot_wal_keep_size` limits how much WAL is kept. A slot that goes over the cap becomes invalid. You must handle it by creating it again and taking a new snapshot.

> [!ANALOGY] Think of it like
>
> A replication slot works like a hold on a library book. The library keeps your copy until you return it. So nothing is lost while you are away. The analogy breaks because a library can lend a second copy. WAL is one sequence that cannot be split or replaced.

```sql
SHOW wal_level;

SELECT slot_name,
       plugin,
       slot_type,
       active,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal,
       wal_status
FROM pg_replication_slots
ORDER BY pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) DESC NULLS LAST;
```

Set an alert on `retained_wal`. Also alert on `active = false` for a logical slot. An inactive slot with growing retained WAL is a classic cause of a disk-full outage on a primary database. The primary is the main server that takes writes. This problem is easy to miss. Nothing else on the database looks wrong.

> [!KEY] Key idea
>
> A replication slot keeps WAL until its consumer reads it, so alert on retained WAL and on inactive logical slots.

## Architecture

The diagram shows one write from the application to Kafka. Kafka is the message system that stores the events. Explain this point. The data page and the WAL record are written separately. The replication slot keeps the WAL available for the connector.

```mermaid
flowchart LR
  A["Application transaction"] --> W["WAL record at commit"]
  A --> P["Heap page in shared buffers"]
  W --> R["Logical decoding with pgoutput"]
  R --> S["Replication slot position"]
  S --> D["Debezium connector"]
  D --> K["Kafka topic"]
```

- The connector reads the WAL record. The heap page is written later. After a crash, PostgreSQL replays the WAL to restore it.
- `wal_level=logical` makes the WAL carry enough detail to decode row changes.
- The replication slot records the connector's position. WAL behind that position cannot be removed.
- The publication filters which tables reach the decoder (the part that turns WAL into change events). So the connector does not get changes it does not need.
- Debezium saves its position back to the slot after it has published. So a restart can send recent events again. That is the source of at-least-once delivery.

## Code walkthrough

The first block is the index design for the order history query. It also has an EXPLAIN check. Run it on a local PostgreSQL 16. Use a generated table with a few hundred thousand rows. Then compare the estimated and actual row counts.

```sql
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at);
ANALYZE orders;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM orders
WHERE user_id = 42
  AND created_at >= now() - interval '30 days'
ORDER BY created_at;
```

If the plan shows a Sort node above a Seq Scan, the index is not used. Check that the first column of the index matches an equality in the filter. Also check that `ANALYZE` has run.

This is the keyset pagination function in TypeScript, with the `pg` library. The cursor is a string, not a `Date`. A JavaScript date keeps only milliseconds. A PostgreSQL timestamp keeps microseconds. Going through a `Date` moves the boundary. So rows at the page edge can be skipped or repeated.

```ts
import { Pool } from 'pg'

export type Cursor = { createdAt: string; id: string }

export async function fetchUsersPage(pool: Pool, cursor: Cursor | null, limit = 500) {
  const params: unknown[] = [limit]
  let where = ''
  if (cursor) {
    params.push(cursor.createdAt, cursor.id)
    where = 'WHERE (created_at, id) < ($2::timestamptz, $3::bigint)'
  }
  const { rows } = await pool.query<{ id: string; created_at: string; country: string | null }>(
    `SELECT id, created_at::text AS created_at, country
       FROM users
       ${where}
      ORDER BY created_at DESC, id DESC
      LIMIT $1`,
    params,
  )
  const last = rows.at(-1)
  return { rows, next: last ? { createdAt: last.created_at, id: last.id } : null }
}
```

Key lines. `created_at::text` returns the timestamp with full precision. The text cast changes the type. Casting back to `timestamptz` reads it exactly. The row-value comparison matches the descending order. The function returns the next cursor from the last row. So the caller can store it. The `where` string is built only from constants. Every value goes through a parameter. So there is no SQL injection path. SQL injection means an attacker changes a query with their own text.

The outbox poller uses `FOR UPDATE SKIP LOCKED`. So several workers can run at once. They do not take the same rows. The publish step runs inside the transaction. So a failure rolls back the claim (the rows taken for this worker). Another worker then retries.

```ts
import { Pool, PoolClient } from 'pg'

type OutboxRow = {
  id: string
  aggregate_type: string
  aggregate_id: string
  idempotency_key: string
  payload: unknown
  timestamp: string
}

export async function drainOutbox(
  pool: Pool,
  publish: (rows: OutboxRow[]) => Promise<void>,
): Promise<number> {
  const client: PoolClient = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query<OutboxRow>(
      `SELECT id, aggregate_type, aggregate_id, idempotency_key, payload, timestamp
         FROM "application".outbox
        ORDER BY timestamp, id
        LIMIT 100
          FOR UPDATE SKIP LOCKED`,
    )
    if (rows.length > 0) {
      await publish(rows)
      await client.query(
        `DELETE FROM "application".outbox WHERE id = ANY($1::uuid[])`,
        [rows.map((r) => r.id)],
      )
    }
    await client.query('COMMIT')
    return rows.length
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
```

Key lines. `SKIP LOCKED` makes the batch claim non-blocking. A second poller skips the rows the first one has locked. The publish runs before the delete. If a crash happens after publish and before commit, the rows stay in the table. They are published again on the next run. That is the at-least-once guarantee. So the consumer must deduplicate. Deduplicate means remove repeated copies of the same event. Keep the transaction short. A slow broker (the Kafka server) holds row locks for as long as the publish takes.

This isolation check runs in two `psql` sessions. `psql` is the PostgreSQL command line tool. It shows that READ COMMITTED and REPEATABLE READ behave differently. Open session A and session B. Run the statements in the order given.

```sql
-- Session A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;

-- Session B
UPDATE accounts SET balance = balance + 100 WHERE id = 1;  -- autocommit

-- Session A
SELECT balance FROM accounts WHERE id = 1;  -- same value as before
COMMIT;
```

Repeat this with `READ COMMITTED` in session A. The second read returns the new balance. That is the non-repeatable read that the table above lists. A non-repeatable read gives a different value when you read the same row again.

This replication slot monitoring query is the one to put on a dashboard. It needs PostgreSQL 13 or later for `wal_status`.

```sql
ALTER SYSTEM SET max_slot_wal_keep_size = '20GB';
SELECT pg_reload_conf();

SELECT slot_name,
       active,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal,
       wal_status
FROM pg_replication_slots;
```

The `ALTER SYSTEM` line sets a cap. `ALTER SYSTEM` changes a server setting and saves it. Choose the value from the disk size and the expected outage time. Write the number in the runbook (the team's guide for problems) with its reason. A cap protects the disk. But a long connector outage then loses the slot. So the connector needs a plan to take a new snapshot.

## Practical implementation

Related lab: lab-sql. Run these steps on a local PostgreSQL 16. Set `wal_level=logical` in the compose file. Do it the same way the Debezium demo does.

1. Generate 500 000 rows in `orders`, with random user ids and timestamps. Expected result: the table exists and `ANALYZE` completes.
2. Run the order history query twice. Once with no index. Once with `CREATE INDEX orders_user_created_idx ON orders (user_id, created_at)`. Expected result: the plan changes from Seq Scan with Sort to Index Scan with no Sort node. The buffer count drops.
3. Compare OFFSET pagination at page 5000 with the keyset function at the same position. Expected result: OFFSET reads about 500 000 rows. The keyset query reads about 500.
4. Create the partial index on open orders. Check that a query with `status = 'open'` uses it. Check that a query with `status <> 'filled'` does not. Expected result: the first plan names the partial index. The second plan does not.
5. Repeat the isolation test in two sessions, for READ COMMITTED and for REPEATABLE READ. Expected result: the second read returns the new balance under READ COMMITTED. Under REPEATABLE READ it returns the old balance.
6. Reproduce the deadlock with two transfers. They lock accounts in opposite order. Expected result: one transaction fails with SQLSTATE 40P01. Fix the order and run it again. Expected result: both transfers succeed.
7. Run the outbox poller in two processes at once, with a batch of 100 rows. Expected result: each event is published once. The two processes never claim the same row.
8. Create a logical replication slot with `pg_create_logical_replication_slot('demo', 'pgoutput')`. Stop reading it. Insert 10 000 rows, then run the monitoring query. Expected result: `retained_wal` grows. Drop the slot after the check.

Evidence to keep: the two EXPLAIN plans from step 2. Also the OFFSET and keyset plans from step 3. Add one sentence to each, naming the node that changed. Also paste the step 6 error message and the step 8 monitoring output.

## Common mistakes

- **Putting the range column first in a composite index.** The index cannot seek on the equality column. Why it is wrong: the first column decides what the index can seek on. What to do instead: put equality columns first, then the one range or sort column.
- **Using OFFSET for a deep page.** It reads and throws away every earlier row. Why it is wrong: the cost grows with the page number. What to do instead: use keyset pagination. Use a row-value comparison and a unique tiebreaker in the sort.
- **Passing the keyset cursor through a JavaScript Date.** A Date keeps milliseconds and drops microseconds. Why it is wrong: the page edge moves. So rows are skipped or repeated. What to do instead: keep the cursor as the database text value. Cast it back in SQL.
- **Believing REPEATABLE READ prevents every anomaly.** Write skew is still possible. Why it is wrong: the transaction takes one snapshot. But it does not lock rows it only reads. What to do instead: use SERIALIZABLE with a retry. Or use an explicit `FOR UPDATE` on the rows the rule depends on.
- **Holding a transaction open across a network call.** A network call is a request to another system over the network. Row locks and the old snapshot stay in place for the whole call. Why it is wrong: VACUUM cannot clean up, and other writers wait. What to do instead: claim the rows, make the call, and keep the transaction only as long as the lock needs.
- **Creating a replication slot and forgetting it.** The slot keeps WAL forever when nothing reads it. Why it is wrong: the disk fills, and the primary stops. What to do instead: monitor `retained_wal`, set `max_slot_wal_keep_size`, and drop slots that no connector uses.
- **Running with a superuser for a replication connection.** The connector gets rights it does not need. Why it is wrong: a leaked password then controls the whole database. What to do instead: use a dedicated role with the replication attribute. It should have read access to the published tables only.

## What you can skip

- **Vacuum tuning parameters.** You need to know that vacuum reclaims dead tuples. You also need to know that a long transaction blocks it. The cost settings and per-table thresholds are operations work for a DBA (a database administrator).
- **Planner cost constants.** You need to read a plan and see when the estimate is wrong. The constants that drive the planner's choice are not needed for the interview.
- **Partitioning internals.** You need the trade-off. Partitions help pruning (skipping parts of a table that a query does not need) and retention (keeping data for a set time). But they add planning and maintenance cost. The steps to attach and detach a partition are not needed here.

## References

- [PostgreSQL documentation: Indexes](https://www.postgresql.org/docs/current/indexes.html)
- [PostgreSQL documentation: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)
- [PostgreSQL documentation: Concurrency control and MVCC](https://www.postgresql.org/docs/current/mvcc.html)
- [PostgreSQL documentation: Transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- [PostgreSQL documentation: Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [PostgreSQL documentation: Write-ahead logging](https://www.postgresql.org/docs/current/wal.html)
- [PostgreSQL documentation: Logical decoding](https://www.postgresql.org/docs/current/logicaldecoding.html)
- [PostgreSQL documentation: Replication slots](https://www.postgresql.org/docs/current/warm-standby.html)
- [PostgreSQL documentation: max_slot_wal_keep_size](https://www.postgresql.org/docs/current/runtime-config-replication.html)
- [Debezium documentation](https://debezium.io/documentation/)
