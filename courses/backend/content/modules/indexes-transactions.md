## The idea in one minute

An index is a second structure that trades write cost and storage for faster reads. A transaction is a promise about several writes at once, and the isolation level decides how much of other transactions' work a transaction may see. Both topics come down to the same question: what does the database have to do, and what does it cost?

In PostgreSQL, the default index is a B-tree. It keeps keys sorted, so the planner can find a value in a few page reads and can scan a range in order. Without a suitable index, the planner reads the whole table. That is fast for a small table and expensive for a large one, which is why the same query can be instant in staging and slow in production.

## How it works

A B-tree with a composite key is sorted by the first column, then by the second within each value of the first. The leftmost-prefix rule follows from that: the index helps a query on the first column alone, but not on the second column alone. Put equality columns first and the range column last.

```sql
CREATE INDEX orders_customer_created
  ON orders (customer_id, created_at DESC)
  INCLUDE (status, total_minor);
```

This serves `WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 20` without a sort. The `INCLUDE` columns sit in the index leaves, so the query can read `status` and `total_minor` from the index alone, if the visibility map shows the pages are all visible. That is an index-only scan.

Read the plan before you change anything. `EXPLAIN (ANALYZE, BUFFERS)` runs the query and reports actual rows against estimated rows. A large gap usually means stale statistics, so run `ANALYZE` on the table and compare again.

Isolation decides what a transaction sees from concurrent work. PostgreSQL's default, Read Committed, gives each statement a fresh snapshot. Repeatable Read gives the whole transaction one snapshot. Serializable also detects dependencies that would make the result differ from any serial order, and aborts one transaction, so the application must retry it.

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Single-column B-tree | One more write per insert, per index | One column filters or joins most often |
| Composite index | Wider keys, and only helps the leftmost prefix | Queries filter on several columns in a fixed order |
| Covering index with INCLUDE | More storage and write cost | A hot query can be answered without touching the table |
| Partial index | Maintained only for matching rows | Most rows are excluded by a stable condition, such as status = 'open' |
| Optimistic version column | Clients must retry on conflict | Conflicts are rare and reads dominate |
| Row lock with SELECT FOR UPDATE | Waiting, and a risk of deadlock | Conflicts are frequent and the transaction is short |

## Where it breaks

- **The index exists but the planner ignores it.** Symptom: a sequential scan on a large table. Cause: a function on the column, such as `lower(email)`, without a matching expression index, or a type mismatch that forces a cast. Fix: index the expression, or pass the value in the column's type.
- **Too many indexes.** Symptom: inserts and updates get slower over time. Cause: every index is maintained on each write. Fix: check `pg_stat_user_indexes` for indexes with zero scans and drop them after review.
- **A transaction stays open.** Symptom: the table grows, and vacuum cannot reclaim dead rows. Cause: an idle transaction holds an old snapshot, often from a request that waits on an external call. Fix: keep the external call outside the transaction, and set `idle_in_transaction_session_timeout`.
- **A lost update under Read Committed.** Symptom: two requests read a stock of 5 and both sell 3. Cause: read, compute and write in separate statements. Fix: a conditional update such as `UPDATE ... WHERE stock >= 3`, checked by the row count, or `SELECT ... FOR UPDATE`.
- **Pool exhaustion.** Symptom: requests time out waiting for a connection while the database is mostly idle. Cause: transactions hold connections while they wait on other services. Fix: shorten the hold time, and set a wait timeout on the pool.

## What AI gets wrong here

- **It suggests an index on every filtered column.** Catch it by measuring the write latency and the plan before and after.
- **It reads the estimated cost as a time.** Catch it with `ANALYZE` timings and buffer counts, which are measurements.
- **It recommends Serializable everywhere.** Catch it by measuring the retry rate under load. A high rate is a cost, not a safety gain.
- **It writes SELECT then UPDATE and calls it safe.** Catch it by running two sessions in a script at the same time and checking the final value.
- **It names N+1 but fixes it by reading everything.** Catch it by checking the query count and the result size after the change.

## In the interview

Answer in about 75 seconds. Name the query and its filters, then the index that serves it, with the column order and why. Say how you would confirm the plan with `EXPLAIN ANALYZE`. For concurrency, state the anomaly you fear, such as a lost update, and the mechanism that prevents it, with its cost.

If the interviewer asks about isolation, name the anomaly first. Each level is defined by which anomalies it allows, and that gives a precise answer.
