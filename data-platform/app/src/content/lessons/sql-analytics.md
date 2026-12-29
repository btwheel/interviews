> [!SUMMARY] In 60 seconds
>
> - Count the rows you want before you write a join. A join that makes extra rows also makes every count too high.
> - Use NOT EXISTS for anti-joins. An anti-join finds rows that have no match. NOT IN returns no rows when the subquery has a NULL.
> - Window functions run after grouping. You cannot put them in WHERE. Compute them in a CTE, then filter in the outer query.
> - Pick ROW_NUMBER, RANK or DENSE_RANK by what the report means. Add a unique tiebreaker to every ORDER BY.
> - For gaps and islands, subtract a row number from the value. Each unbroken run then gets the same label.

## Overview

This lesson builds your skill in analytical SQL. SQL is the language for asking questions of a database. The schema is from a fintech app: users, accounts, instruments, orders, trades and deposits. A data platform engineer writes these queries every day. They check a pipeline, answer a product question or check a model. The dialect is PostgreSQL 16 or later. Warehouse dialects differ. So treat the syntax here as the common core. Check any warehouse-specific function in its documentation before you use it.

The lesson covers joins and anti-joins, aggregation with FILTER and HAVING, common table expressions, window functions with frames, latest-row-per-key deduplication, gaps and islands, NULL pitfalls and COUNT DISTINCT. Each section gives a working query. It also explains why the query is written that way. Most interview SQL is a variation of these patterns. Your goal is to recognize the pattern and write it without notes.

By the end you can:

- Write top-N per group, running totals and latest-row-per-key queries from memory
- Explain ROW_NUMBER vs RANK vs DENSE_RANK with an example that has ties
- Detect duplicates and gaps in event data with SQL
- Write an anti-join with NOT EXISTS and explain why NOT IN is risky with NULLs

## Engineering context

A trading app records a user's activity as a chain of tables. A user deposits money and opens an account. The user places an order. The order fills as one or more trades. Each step creates rows. Those rows are useful on their own. They are also useful when joined.

A product question asks how many users traded in the last 30 days. It crosses three tables. It must not count a user twice, even if that user placed twenty orders. A finance question asks for the daily notional traded per market. Notional is the value of a trade: quantity times price. That query must match each trade to its instrument. It must not lose a trade whose instrument row is missing.

Schema used throughout:

```sql
CREATE TABLE users (id bigint PRIMARY KEY, created_at timestamptz NOT NULL, country char(2));
CREATE TABLE accounts (id bigint PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id), currency char(3) NOT NULL);
CREATE TABLE instruments (id bigint PRIMARY KEY, symbol text NOT NULL UNIQUE, market text NOT NULL);
CREATE TABLE orders (
  id bigint PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id),
  instrument_id bigint NOT NULL REFERENCES instruments(id),
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  qty numeric(18,4) NOT NULL,
  price numeric(18,4),  -- NULL for market orders
  status text NOT NULL,
  created_at timestamptz NOT NULL
);
CREATE TABLE trades (id bigint PRIMARY KEY, order_id bigint NOT NULL REFERENCES orders(id), qty numeric(18,4) NOT NULL, price numeric(18,4) NOT NULL, executed_at timestamptz NOT NULL);
CREATE TABLE deposits (id bigint PRIMARY KEY, user_id bigint NOT NULL REFERENCES users(id), amount numeric(18,2) NOT NULL, currency char(3) NOT NULL, created_at timestamptz NOT NULL);
```

## Technical deep dive

### Joins and anti-joins

An inner join keeps only rows that match on both sides. A left join keeps every row from the left side. When there is no match, it fills the right side with NULL. NULL means there is no value. Most data bugs come from choosing the wrong join type. Others come from a join that makes extra rows.

The main risk is multiplication. If `orders` has one row per order, and `trades` has many rows per order, the join repeats each order once for each trade. Then a `count(*)` counts trades, not orders. Count the grain you want before you write the join. The grain is what one row means: one row per order, one row per trade, or one row per user.

```mermaid
flowchart LR
  O["One order"] -->|"join"| R1["Row for trade 1"]
  O -->|"join"| R2["Row for trade 2"]
  R1 --> C["Count gives 2"]
  R2 --> C
```

*Joining to trades turns one order into two rows.*

An anti-join returns the rows on the left that have no match on the right. Write it with `NOT EXISTS`. It handles NULL correctly. You can also write it with a left join and an IS NULL filter.

> [!ANALOGY] Think of it like
>
> An anti-join works like a door check. It looks for names that are missing from a guest list. The comparison breaks down here. A guest list has clean names. A NULL in the subquery is like an entry nobody can match. That makes the whole check unreliable.

```sql
SELECT u.id
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM deposits d WHERE d.user_id = u.id
);
```

The same result with a left join:

```sql
SELECT u.id
FROM users u
LEFT JOIN deposits d ON d.user_id = u.id
WHERE d.id IS NULL;
```

Both return users who never deposited. Prefer `NOT EXISTS` when the right side could contain NULLs in the join column. The left-join version is still correct. The `NOT IN` version is not. See the NULL pitfalls section below.

> [!WARNING] Watch out
>
> A NOT IN over a subquery that can return NULL returns no rows at all. The query gives no error. Use NOT EXISTS for anti-joins.

> [!KEY] Key idea
>
> Count the grain you want before the join, and use NOT EXISTS for anti-joins.

### Aggregation, FILTER and HAVING

`GROUP BY` collapses rows into one row per group. `HAVING` filters groups after aggregation. `WHERE` filters rows before aggregation. A group filter in `WHERE` is an error. A row filter in `HAVING` is slow and confusing.

The `FILTER` clause adds a condition to one aggregate. One scan can then produce several counts. It is cleaner than `CASE WHEN` inside `sum`. PostgreSQL runs it in the same pass.

```sql
SELECT user_id,
       count(*) FILTER (WHERE side = 'buy')  AS buys,
       count(*) FILTER (WHERE side = 'sell') AS sells,
       count(*)                              AS total
FROM orders
WHERE status = 'filled'
GROUP BY user_id;
```

A daily notional by market, with a threshold on the number of fills:

```sql
SELECT i.market,
       date_trunc('day', t.executed_at) AS day,
       sum(t.qty * t.price)             AS notional,
       count(*)                         AS fills
FROM trades t
JOIN orders o      ON o.id = t.order_id
JOIN instruments i ON i.id = o.instrument_id
GROUP BY i.market, date_trunc('day', t.executed_at)
HAVING count(*) >= 10
ORDER BY day, i.market;
```

> [!KEY] Key idea
>
> FILTER counts several conditions in one scan. HAVING filters groups after the aggregation.

### Common table expressions

A common table expression (CTE) gives a name to an intermediate result. You create it with `WITH`. CTEs make long queries easier to read. You can check each step by selecting from it alone. Since PostgreSQL 12, a CTE that is used once is inlined into the main query. The planner can then push filters into it. Use `MATERIALIZED` only in two cases. Use it when you want the CTE computed once and reused. Use it when you need to stop the planner from pushing a filter into it.

```sql
WITH fills AS (
  SELECT o.user_id, t.qty * t.price AS notional, t.executed_at
  FROM trades t
  JOIN orders o ON o.id = t.order_id
  WHERE t.executed_at >= date '2026-01-01'
),
per_user AS (
  SELECT user_id,
         sum(notional) AS total_notional,
         count(*)      AS fills
  FROM fills
  GROUP BY user_id
)
SELECT u.id, u.country, p.total_notional, p.fills
FROM per_user p
JOIN users u ON u.id = p.user_id
ORDER BY p.total_notional DESC
LIMIT 20;
```

Each CTE does one job. The first selects the fills in the period. The second adds them up per user. The final select adds the user details. If the final result looks wrong, select from `fills` or `per_user` alone. That shows which step broke.

> [!ANALOGY] Think of it like
>
> A CTE works like prep bowls set out before service. Each bowl holds one finished step. The final dish combines them. The comparison breaks down here. A prep bowl is filled once. The planner may inline a CTE, so it never builds it at all.

> [!KEY] Key idea
>
> Name each step as a CTE so you can check any step alone.

### Window functions and frames

A window function computes a value across rows that relate to the current row. It does not collapse the rows. The window is defined by `OVER`. `PARTITION BY` splits the rows into separate groups. `ORDER BY` sorts the rows inside each group. The frame decides which rows in the group count.

A running total needs an explicit frame. The default frame is a common trap:

```sql
SELECT user_id,
       created_at::date AS day,
       amount,
       sum(amount) OVER (
         PARTITION BY user_id
         ORDER BY created_at
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_total
FROM deposits;
```

When `ORDER BY` is present and no frame is given, PostgreSQL uses `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. RANGE treats rows with the same `ORDER BY` value as peers. Two deposits at the same timestamp both get the total of both. `ROWS` counts physical rows. Each deposit then gets its own running total. Write `ROWS` when you want one value per row.

> [!WARNING] Watch out
>
> With ORDER BY present and no frame given, the default is RANGE. Two deposits with the same timestamp then share one running total. The report changes without any error.

> [!ANALOGY] Think of it like
>
> A running total works like a bar tab. Each new drink adds to the amount so far. The frame is the part of the tab you still count. The comparison breaks down here. A tab has no ties. Two deposits can share a timestamp. That is why the frame must be explicit.

A seven-day moving average of the daily average price per symbol:

```sql
WITH daily AS (
  SELECT i.symbol,
         date_trunc('day', t.executed_at)::date AS day,
         avg(t.price)                           AS avg_price
  FROM trades t
  JOIN orders o      ON o.id = t.order_id
  JOIN instruments i ON i.id = o.instrument_id
  GROUP BY i.symbol, date_trunc('day', t.executed_at)
)
SELECT symbol,
       day,
       avg_price,
       avg(avg_price) OVER (
         PARTITION BY symbol
         ORDER BY day
         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
       ) AS ma7
FROM daily;
```

The moving average uses trading days that have a row. It does not use calendar days. If a symbol has no trades on a day, that day has no row. The window skips it. That is correct for a price series. It is wrong for a time-based average. A calendar table fixes this. Gaps and islands covers the calendar table.

`LAG` and `LEAD` read a value from a nearby row. This query gives the time between a user's fills:

```sql
SELECT o.user_id,
       t.executed_at,
       t.executed_at - lag(t.executed_at) OVER (
         PARTITION BY o.user_id ORDER BY t.executed_at
       ) AS gap_since_previous
FROM trades t
JOIN orders o ON o.id = t.order_id;
```

The first fill for each user gets NULL as the gap. There is no earlier row. Decide whether NULL means "first event" in the report. Then say so.

> [!KEY] Key idea
>
> A window keeps every row and adds a value to each one. The frame decides which rows count.

### Ranking functions

`ROW_NUMBER`, `RANK` and `DENSE_RANK` all number rows inside a partition. They differ only in how they handle ties. A tie means two rows have the same value.

- `ROW_NUMBER` gives each row a unique number. Among ties, the order is arbitrary.
- `RANK` gives tied rows the same number. Then it skips numbers. Two rows tied at 1 are followed by 3.
- `DENSE_RANK` gives tied rows the same number. It does not skip numbers. Two rows tied at 1 are followed by 2.

> [!INTERVIEW] In the interview
>
> Expect a question about ties. A strong answer picks ROW_NUMBER for a hard cap. It picks DENSE_RANK to keep every tied value. It explains why RANK's gaps confuse a report. Mention the unique tiebreaker that keeps the result the same each run.

Top three instruments by notional inside each market, with ties handled on purpose:

```sql
WITH by_symbol AS (
  SELECT i.market,
         i.symbol,
         sum(t.qty * t.price) AS notional
  FROM trades t
  JOIN orders o      ON o.id = t.order_id
  JOIN instruments i ON i.id = o.instrument_id
  GROUP BY i.market, i.symbol
),
ranked AS (
  SELECT market,
         symbol,
         notional,
         ROW_NUMBER() OVER (PARTITION BY market ORDER BY notional DESC) AS rn,
         RANK()       OVER (PARTITION BY market ORDER BY notional DESC) AS rnk,
         DENSE_RANK() OVER (PARTITION BY market ORDER BY notional DESC) AS drnk
  FROM by_symbol
)
SELECT *
FROM ranked
WHERE drnk <= 3
ORDER BY market, drnk;
```

Window functions cannot appear in `WHERE`. So put the ranking in a CTE. Put the filter in the outer query. Choose the function by what the business means. "Top three rows" with a hard cap uses `ROW_NUMBER`. "Top three values, ties included" uses `DENSE_RANK`. `RANK` is rarely right in a report. Its gaps confuse readers.

> [!KEY] Key idea
>
> Pick the ranking function by the business rule. A hard cap uses ROW_NUMBER. Keeping every tied value uses DENSE_RANK.

### Latest row per key

A table that receives updates or retries holds several rows per entity. The latest row per key is the current state. PostgreSQL has `DISTINCT ON`. It is short and fast with a matching index. The portable form uses `ROW_NUMBER`.

```sql
SELECT DISTINCT ON (order_id)
       order_id, qty, price, executed_at
FROM trades
ORDER BY order_id, executed_at DESC, id DESC;
```

The same result with `ROW_NUMBER`. This works in every dialect that supports window functions:

```sql
SELECT order_id, qty, price, executed_at
FROM (
  SELECT t.*,
         ROW_NUMBER() OVER (
           PARTITION BY order_id
           ORDER BY executed_at DESC, id DESC
         ) AS rn
  FROM trades t
) x
WHERE rn = 1;
```

The tiebreaker `id DESC` is required. Two trades with the same `executed_at` could come back in any order. The result would then change between runs. Always end the `ORDER BY` with a unique column.

The same pattern removes duplicates from a retried ingestion. Say the same trade arrived twice with two different ingestion ids. Partition by the business key, not by the ingestion id. Then keep one row.

> [!ANALOGY] Think of it like
>
> The latest row per key works like a contact card. A new phone number replaces the old one. You keep the newest entry for each person and ignore the rest. The comparison breaks down here. A contact app edits in place. A trades table keeps every row. You pick the latest one when you read it.

```mermaid
flowchart LR
  T["All trade rows for an order"] --> P["Group by order id"]
  P --> S["Sort newest first with id tiebreaker"]
  S --> K["Keep row number 1"]
```

*Keep the first row of each group after sorting.*

> [!KEY] Key idea
>
> The latest row per key is the first row after sorting newest first. A unique tiebreaker keeps that choice the same each time.

### Gaps and islands

A gap-and-island query finds runs of consecutive values. Examples are consecutive days with activity, consecutive sequence numbers, or periods above a threshold. The trick is to subtract a row number from the value. Consecutive values give the same difference. So the difference labels each run.

This query finds consecutive calendar days with at least one fill, per user:

```sql
WITH days AS (
  SELECT DISTINCT o.user_id, t.executed_at::date AS day
  FROM trades t
  JOIN orders o ON o.id = t.order_id
),
islands AS (
  SELECT user_id,
         day,
         day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS island
  FROM days
)
SELECT user_id,
       min(day)   AS streak_start,
       max(day)   AS streak_end,
       count(*)   AS days_in_streak
FROM islands
GROUP BY user_id, island
ORDER BY days_in_streak DESC;
```

In PostgreSQL, `date minus integer` returns a date. So `day - row_number` gives one constant for every row in an unbroken run. The `DISTINCT` is needed. A user with three fills on one day would otherwise get three rows with the same date. That breaks the arithmetic.

```mermaid
flowchart TD
  D["Next active day"] --> Q{"One day after the previous?"}
  Q -->|"Yes"| SAME["Same island"]
  Q -->|"No"| NEW["New island starts"]
```

*The difference between day and row number labels each unbroken run.*

Calendar days are wrong for a market. A Friday fill and a Monday fill are one trading streak, not a gap. Use a trading calendar table. Number the trading days, not the calendar days:

```sql
WITH cal AS (
  SELECT day, ROW_NUMBER() OVER (ORDER BY day) AS idx
  FROM trading_calendar
),
active AS (
  SELECT DISTINCT o.user_id, t.executed_at::date AS day
  FROM trades t
  JOIN orders o ON o.id = t.order_id
),
numbered AS (
  SELECT a.user_id,
         c.day,
         c.idx - ROW_NUMBER() OVER (PARTITION BY a.user_id ORDER BY c.idx) AS island
  FROM active a
  JOIN cal c ON c.day = a.day
)
SELECT user_id, min(day) AS streak_start, max(day) AS streak_end, count(*) AS trading_days
FROM numbered
GROUP BY user_id, island;
```

The calendar index is the position of each trading day. Take a user who is active on indexes 5, 6, 7 and 9. Ordered by index, their row numbers are 1, 2, 3 and 4. The differences are 4, 4, 4 and 5. The first three form one streak. The fourth starts a new one. The `trading_calendar` table is an assumption here. Use the calendar source your company keeps.

> [!KEY] Key idea
>
> Number the periods that really happen, such as trading days, before you look for gaps.

### NULL pitfalls and COUNT DISTINCT

NULL is not a value. It means there is no value. Comparing it with anything gives NULL. That includes another NULL. A `WHERE` clause treats NULL as false.

- `WHERE price <> 0` drops the market orders. NULL is not less than 0 and not greater than 0. Write `WHERE price IS NULL OR price <> 0` if market orders should stay.
- `WHERE price = NULL` never matches. Use `IS NULL`.
- `count(price)` counts the non-NULL prices. `count(*)` counts rows. On this table, they differ.
- `avg` and `sum` ignore NULL inputs. `avg(price)` is the average of the limit orders only. That may not be what the report means.
- `sum` over zero non-NULL rows returns NULL, not 0. Wrap it in `coalesce(sum(...), 0)` when the report needs zero.
- `NOT IN (subquery)` returns no rows at all if the subquery returns one NULL. The test becomes NULL for every row. Use `NOT EXISTS`.

```sql
SELECT count(*)     AS orders,
       count(price) AS limit_orders,
       avg(price)   AS avg_limit_price,
       coalesce(sum(qty * price), 0) AS notional
FROM orders
WHERE status = 'filled';
```

`COUNT(DISTINCT ...)` is the right way to count unique users. But it is expensive. PostgreSQL must sort or hash every value in each group. It cannot combine partial results in the same pass. For a daily active-user count on a large table, measure the query first with `EXPLAIN (ANALYZE, BUFFERS)`. Some warehouses offer approximate distinct counts with HyperLogLog. They trade accuracy for speed. You must say so in the report.

```sql
SELECT date_trunc('day', o.created_at)::date AS day,
       count(DISTINCT o.user_id)             AS active_traders
FROM orders o
JOIN trades t ON t.order_id = o.id
GROUP BY 1
ORDER BY 1;
```

> [!KEY] Key idea
>
> NULL is not a value. So comparisons and NOT IN need explicit handling.

## Architecture

SQL does not run in the order you write it. The database handles the clauses in a fixed logical order. Most confusing results come from forgetting this order. A column alias defined in `SELECT` cannot be used in `WHERE`, because `WHERE` runs first. A window function runs after `HAVING`. So it cannot appear in `WHERE`. The diagram shows the logical order.

```mermaid
flowchart LR
  F["FROM and JOIN"] --> W["WHERE row filter"]
  W --> G["GROUP BY"]
  G --> H["HAVING group filter"]
  H --> WF["Window functions"]
  WF --> S["SELECT list"]
  S --> D["DISTINCT"]
  D --> O["ORDER BY"]
  O --> L["LIMIT"]
```

- `WHERE` sees raw rows. It can use table columns. It cannot use aliases or aggregates.
- `HAVING` sees groups. It can use aggregates such as `count(*)`.
- Window functions run after grouping. So `ROW_NUMBER` ranks the grouped rows. To rank raw rows, do the ranking before the aggregation.
- `ORDER BY` can use a select alias. It runs after the select list.

## Code walkthrough

The examples are SQL. Run them on a local PostgreSQL 16 with the schema above and a few hundred generated rows. The first block builds a small dataset. You can change it.

```sql
INSERT INTO users VALUES (1, '2026-01-01', 'TR'), (2, '2026-01-02', 'DE'), (3, '2026-01-03', 'TR');
INSERT INTO instruments VALUES (10, 'THYAO', 'BIST'), (11, 'AAPL', 'NASDAQ');
INSERT INTO orders VALUES
  (100, 1, 10, 'buy',  10, 100.00, 'filled', '2026-03-02 09:00+03'),
  (101, 1, 10, 'sell', 10, NULL,   'filled', '2026-03-03 09:00+03'),
  (102, 2, 11, 'buy',  2,  190.00, 'filled', '2026-03-03 15:00+03'),
  (103, 3, 11, 'buy',  5,  190.00, 'open',   '2026-03-04 10:00+03');
INSERT INTO trades VALUES
  (1, 100, 10, 101.00, '2026-03-02 09:05+03'),
  (2, 100, 0,  101.00, '2026-03-02 09:05+03'),
  (3, 101, 10, 103.00, '2026-03-03 09:10+03'),
  (4, 102, 2,  191.00, '2026-03-03 15:01+03');
INSERT INTO deposits VALUES
  (1, 1, 500.00, 'TRY', '2026-02-01 10:00+03'),
  (2, 1, 250.00, 'TRY', '2026-02-01 10:00+03'),
  (3, 2, 100.00, 'EUR', '2026-02-05 10:00+03');
```

Trade 2 has quantity 0. It has the same timestamp as trade 1. It is here to show how a zero-quantity row and a tie change the results. Run the running-total query with `RANGE` and with `ROWS`. Use the two deposits at the same timestamp for user 1. The RANGE version gives both rows 750. The ROWS version gives one row 500 and the other 750. Which row gets which value depends on the order of the tied rows. Add `id` to the `ORDER BY` to make the ROWS result the same every time. This is the difference the frame section describes.

A reconciliation check that catches multiplication from a bad join:

```sql
SELECT (SELECT count(*) FROM trades) AS trades,
       (SELECT count(*) FROM trades t JOIN orders o ON o.id = t.order_id) AS trades_joined_to_orders;
```

Joining to `orders` on its primary key cannot multiply rows. So both numbers must match. If they differ, the key is not unique or the join condition is wrong. Run the same pair of counts after any new join in a report. It is the first check to add when a number looks too high.

## Practical implementation

This task uses the lab set and the schema above. Related lab: lab-sql.

1. Create the six tables in a local PostgreSQL 16 database. Use the DDL from Engineering context. Expected result: six empty tables and no errors.
2. Insert the sample rows from the code walkthrough. Expected result: 3 users, 2 instruments, 4 orders, 4 trades and 3 deposits.
3. Write an anti-join that returns the users with no deposits. Write it once with `NOT EXISTS` and once with a left join. Expected result: the same single row from both queries. Add one user with no deposit to the sample to test this.
4. Write a query that returns the top two instruments per market by total notional. Use `ROW_NUMBER`. Then change it to `DENSE_RANK`, and add a tie to the data. Expected result: the two versions differ only when a tie is at the cutoff.
5. Write the running total of deposits per user with `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Expected result: each deposit row shows its own running total. This is true even when two deposits share a timestamp.
6. Write the latest trade per order with `DISTINCT ON`. Then rewrite it with `ROW_NUMBER`. Expected result: both versions return the same rows.
7. Write the gaps-and-islands query for consecutive calendar days with fills per user. Add a fill two days after the last one. Confirm that a new island starts.
8. Write a NULL-safe query for market order counts. Count the orders with a NULL price and the orders with a price. Expected result: the two counts add up to the total number of orders.
9. Run `EXPLAIN (ANALYZE, BUFFERS)` on the top-N query with 500 000 generated trades. Note whether the plan uses a sort or an index scan.
10. Write the reconciliation check from the code walkthrough. Run it after every change to the joins.

Evidence to keep: the output of steps 3, 4 and 6 as text. Also keep the `EXPLAIN` output from step 9. Add one sentence that names the most expensive node.

## Common mistakes

- **Joining first and counting rows.** Counting `orders` after joining to `trades` counts trades, not orders. Why it is wrong: the join multiplies rows. What to do instead: count `DISTINCT` on the key you care about, or aggregate each table before you join.
- **Using NOT IN on a subquery that can return NULL.** It returns no rows at all. Why it is wrong: the comparison becomes NULL for every row. What to do instead: use `NOT EXISTS`, which handles NULL correctly.
- **Assuming ties do not matter.** `ROW_NUMBER` breaks ties arbitrarily, so the report changes between runs. Why it is wrong: the result is not the same each run. What to do instead: add a unique column to the `ORDER BY`, or use `DENSE_RANK` and report ties on purpose.
- **Filtering a window function in WHERE.** The query fails, or the author puts the filter at the wrong level. Why it is wrong: `WHERE` runs before window functions. What to do instead: compute the window in a CTE and filter in the outer query.
- **Using RANGE by default in a running total.** Two rows with the same timestamp get the same total. Why it is wrong: RANGE treats peers as one group. What to do instead: write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` when you want one value per row.
- **Computing gaps on calendar days for a market.** A weekend looks like a gap. Why it is wrong: markets are closed on weekends and holidays. What to do instead: number the trading days from a calendar table.

## What you can skip

- **Vendor-specific SQL extensions.** Warehouse dialects differ. The common core in this lesson transfers. Learn the extension when you know the warehouse.
- **Recursive CTEs beyond one example.** They are rare in pipeline work. One example, such as a bill-of-materials or a date series, is enough for the interview.
- **Planner internals such as join order search.** Read `EXPLAIN` output for the node names and row estimates. The PostgreSQL internals lesson covers this. The planner's algorithms are not needed for interview SQL questions.

## References

- [PostgreSQL documentation: SELECT, including WITH queries and window functions](https://www.postgresql.org/docs/current/sql-select.html)
- [PostgreSQL documentation: Window functions](https://www.postgresql.org/docs/current/tutorial-window.html)
- [PostgreSQL documentation: Aggregate expressions and the FILTER clause](https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES)
- [PostgreSQL documentation: Null values](https://www.postgresql.org/docs/current/functions-comparison.html)
