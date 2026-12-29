> [!SUMMARY] In 60 seconds
>
> - A small company needs one trusted list of customers, orders and money, three numbers it reads each week, backups it has restored at least once, and clear access rules.
> - It usually does not need a warehouse, streaming or a cluster yet. Wait for a measured sign that it does.
> - A small setup is PostgreSQL, one scheduled load and one report. Check every total against the bookkeeper before the owner sees it.
> - One person can sell a first paid job with fixed scope: a monthly numbers pack, delivered and signed off.
> - Show the error first. Trust comes from matching the numbers the owner already accepts.
> - Personal data duties start with the first customer row: keep less, protect it, and know the 72-hour breach rule.

## Overview

A small company runs on a few systems: a shop, an invoicing tool, a bank account and a spreadsheet. Each one holds part of the truth. Data work for such a company is mostly about making those parts agree, so the owner can decide without asking three people for numbers that do not match.

This lesson belongs in a data platform course because a large pipeline and a small report have the same shape: a source, a load, a rule, a check and an owner. The scale is different. The judgement is the same. Choose the smallest tool that is safe, clear and easy to check.

By the end you can:

- List what a small company needs from data, and what it does not need yet
- Recognise the signs that a bigger setup is justified, and measure them
- Build and check a small PostgreSQL setup with one load and one report
- Describe a first paid job with a fixed scope
- Explain how trust is earned and which personal data duties apply

## Engineering context

Most small companies have no data team. The owner keeps the numbers in several places. The shop says one thing, the bank says another, and the bookkeeper has a third version at month end. The usual failures are simple. Two customer lists disagree. A load runs twice and every order appears twice. A total is right in one currency and wrong in another. Nobody notices until a decision is already made.

A system of record is the place the company treats as true for one kind of fact. For a small company, that can be one PostgreSQL database with a customers table and an orders table. The goal is not a perfect model. The goal is one place where each fact has one stable id, and where every number can be traced back to rows.

| Question | Small company answer | Not needed yet |
|---|---|---|
| Where is the truth for customers, orders and money? | One PostgreSQL database with a few tables and stable ids from the source | A separate analytics database, a warehouse |
| How fresh must the numbers be? | Once a day or once a week, as the owner reads them | Streaming with Kafka |
| How much compute is needed? | One managed database instance with room to spare | A cluster of machines, Kubernetes |
| Who may read or change the data? | A reader role for reports, an owner role for loads | A data catalog, a feature store |

The "not needed yet" column is not a claim that those tools are bad. Each one costs time to set up, to monitor and to explain. A small company pays that cost before it gets value. Wait until a sign appears that you can measure.

## Technical deep dive

### The signs that a bigger setup is justified

A bigger setup is justified when the current one fails in a way you can measure. Write the measurement down before you change anything.

- A report takes so long that people stop asking for it, and you can time it.
- Data arrives from several sources, such as two shops and two payment providers, and each new join breaks the previous one.
- The owner needs answers within minutes, and a daily load misses that need every time.
- An auditor or the owner asks what a number was on a past date, and the source cannot answer because it overwrites rows.
- The database cannot keep up with the load and the reports together, and you have measured the limit.

If none of these is true, keep the small setup. If one is true, say which one, with the measurement, and say what you would change. That sentence is the start of a good design answer.

### One trusted list: the schema

Each table has a stable id from the source. Constraints make bad rows fail on write, not in a report next month. Money is stored as whole cents, so no rounding error comes from a floating-point type. Here is a small schema. It was syntax-checked with PGlite, the PostgreSQL build used in this project.

```sql
CREATE TABLE customers (
  customer_id integer PRIMARY KEY,
  name        text NOT NULL,
  email       text
);

CREATE TABLE orders (
  order_id     integer PRIMARY KEY,
  customer_id  integer NOT NULL REFERENCES customers (customer_id),
  order_date   date NOT NULL,
  amount_cents bigint NOT NULL CHECK (amount_cents >= 0),
  currency     char(3) NOT NULL
);
```

The `REFERENCES` clause stops an order from pointing to a customer that does not exist. The `CHECK` clause stops a negative amount. Refunds need their own rule, which you decide with the owner and the bookkeeper. Do not hide them by changing the sign of an amount.

### One scheduled load

The shop exports a CSV file each night. The load has two steps: copy the file into a staging table, then move the rows into the real tables with an upsert. An upsert inserts a new row or updates the existing one with the same key. Running the load again then gives the same result, so a retry is safe.

The `COPY` command reads a file on the database server, not on the laptop that runs `psql`. The PostgreSQL documentation says that files named in `COPY` "must reside on or be accessible to the database server machine, not the client". For a file on your own machine, use the `\copy` command in `psql`, which reads the file on the client and sends it to the server.

```sql
CREATE TABLE IF NOT EXISTS staging_orders (LIKE orders INCLUDING DEFAULTS);
TRUNCATE staging_orders;

\copy staging_orders FROM 'orders-export.csv' WITH (FORMAT csv, HEADER true)

INSERT INTO orders (order_id, customer_id, order_date, amount_cents, currency)
SELECT order_id, customer_id, order_date, amount_cents, currency
FROM staging_orders
ON CONFLICT (order_id) DO UPDATE SET
  customer_id  = EXCLUDED.customer_id,
  order_date   = EXCLUDED.order_date,
  amount_cents = EXCLUDED.amount_cents,
  currency     = EXCLUDED.currency;
```

`TRUNCATE` empties the staging table first. Without it, a second run leaves every order in staging twice, and PostgreSQL stops the upsert with an error, because one command may not update the same row two times. Load the customers the same way before the orders, because each order must point to a customer that exists.

Schedule the script with the scheduler the company already runs, such as `cron` on its server. Keep one log line per run: the file name, the number of rows read and the time. Those three facts make a failed night visible in the morning.

### One report: three numbers each week

Agree the three numbers with the owner before you write any SQL. Write them in the report title. A good set answers a question the owner acts on: orders, revenue and open invoices, for example. You decide the exact definitions with the owner, and you write them down.

The report below uses only complete weeks, so a half-finished week does not look like a fall. It was syntax-checked and returns one row per week and currency.

```sql
SELECT date_trunc('week', order_date)::date AS week_start,
       currency,
       count(*) AS orders,
       sum(amount_cents) / 100.0 AS revenue
FROM orders
WHERE order_date >= date '2026-10-26'
  AND order_date <  date '2026-11-30'
GROUP BY 1, 2
ORDER BY 1, 2;
```

Replace the fixed dates with the last four complete weeks when you schedule it. Show the currency column. Never add two currencies together without a rate that the owner has approved and written down.

### Backups that have been restored

A backup you have never restored is a hope, not a backup. The PostgreSQL documentation describes `pg_dump` as writing "a snapshot of a single PostgreSQL database". It also says that a dump is "internally consistent" and that `pg_dump` "does not block other operations on the database while it is working", apart from operations that need an exclusive lock. The custom format can be restored table by table with `pg_restore`.

```sh
pg_dump -Fc -f company-backup.dump company
createdb company_restore_test
pg_restore -d company_restore_test company-backup.dump
```

Once a month, restore the newest dump into a separate test database. Compare the row counts and the totals with the live database. The PostgreSQL documentation also says to run `ANALYZE` after a restore, so the planner has current statistics. Write the date of the last successful restore test on the report page. That line matters more than the backup file.

### Access rules

Reports should not run as the account that owns the tables. Create a reader role with only the rights it needs. The row security documentation says that table owners "normally bypass row security", and that superusers and `BYPASSRLS` roles always bypass it. So an owner account is not a safe reader.

```sql
CREATE ROLE report_reader NOLOGIN;
GRANT SELECT ON orders, customers TO report_reader;
```

Give the owner role to the load script only. Give the reader role to the report and to anyone who needs read access. Keep the list of who holds each role in a short text file in the repository, and review it when someone leaves.

## Trust: reconcile first and show the error first

Trust is earned by matching numbers that the owner already accepts, not by a clean chart. Before the owner sees any report, reconcile a closed month with the bookkeeper's totals. Compare the count of orders and the sum of amounts for each currency.

```sql
SELECT currency,
       count(*) AS orders,
       sum(amount_cents) AS amount_cents
FROM orders
WHERE order_date >= date '2026-11-01'
  AND order_date <  date '2026-12-01'
GROUP BY currency
ORDER BY currency;
```

When the numbers differ, say so first. Write the difference, then list the order ids that explain it. Typical causes are a refund booked later, an order that crossed a month end, a test order in the shop, or a currency conversion the bookkeeper made. Each difference gets a reason and an owner. An unexplained difference is an open item, not a footnote.

An interviewer and an owner both trust a person who shows the error before it is found. They distrust a report that has no error at all in its first version.

## Personal data duties

A customer name and an email address are personal data. The GDPR defines personal data as "any information relating to an identified or identifiable natural person", and a name is a direct identifier. The duties below come from the regulation's text, which you should read yourself in the official source.

- Keep the data only as long as it is needed. Article 5(1)(e) says personal data may be kept "for no longer than is necessary" for the purpose.
- Protect it against loss and unlawful access. Article 5(1)(f) asks for "appropriate security", and Article 32 lists measures such as the ability to restore availability "in a timely manner" after an incident, and regular testing of those measures. A restore test is one of those measures.
- Be able to show what you do. Article 5(2) says the controller must "be able to demonstrate compliance".
- Know the breach rule. Article 33(1) says the controller shall notify the supervisory authority "not later than 72 hours after having become aware of" a personal data breach, unless the breach is unlikely to result in a risk to people. Decide before any breach who must be told, and how you would find out.

Practical steps for a small company: copy only the columns the report needs, so the report does not carry emails. Write down which table holds personal data, who can read it and how long it is kept. Keep the reader role separate from the owner role, as shown above.

## Where AI helps and where it fails

AI helps with a first draft: a load script, an explanation of an error message, a report query, a data dictionary from column names. It is fast at these, and a draft saves time. Check every draft against the data before you use it.

AI fails most often on a join that looks right. The next query looks reasonable. It joins orders to customers on the name, not the id. If two customers are both called Maria Silva, every order from either of them is counted twice. The query raises no error, and the totals are wrong.

```sql
-- Wrong: shop_export holds the customer name instead of the id.
SELECT e.currency, count(*) AS orders, sum(e.amount_cents) AS amount_cents
FROM shop_export e
JOIN customers c ON c.name = e.customer_name
GROUP BY e.currency;
```

A second failure is a fan-out. Joining orders to a table with several rows per order, such as payments, repeats the order amount once per payment. An order paid in two parts then counts double. The check is simple: count the rows before and after the join, and compare the totals with the reconciliation above. A query that passes the reconciliation is trusted. A query that only looks right is not.

## Practical implementation

Build the setup in this order, and stop after each step to check it.

1. Write the three numbers with the owner, including their definitions and the currency rule.
2. Create the two tables with the constraints shown above, in a test database first.
3. Load one real export with `\copy`, then run the upsert twice and confirm the row count does not change.
4. Run the weekly report and compare it with the bookkeeper's totals for one closed month.
5. Write the reconciliation result, including every difference and its reason.
6. Make a dump, restore it into a test database and compare the counts.
7. Create the reader role and check that a report query works with it and that a write fails.
8. Schedule the load, and write the log line the script produces.

Evidence to keep: the schema, the upsert result, the reconciliation sheet with each difference explained, and the date of the last successful restore test.

## Common mistakes

- **Choosing a warehouse because it sounds professional.** A single PostgreSQL database with clear tables is easier to check and explain. Move only when you have a measured reason.
- **Floating-point money.** Store cents as integers. Rounding errors look small, and the bookkeeper finds them.
- **Reports that run as the owner.** The owner role can change the data. Use a reader role.
- **A backup that was never restored.** Restore it into a test database and compare the totals.
- **A join on a name or on a text field.** Join on stable ids only, and check the row count after each join.
- **Showing a clean first report.** Reconcile first. Show the difference, then its reason.
- **Copying every column into the report.** Personal data that the report does not need is a risk you created for no reason.

## What you can skip

- **A data catalog, a feature store or a vector index.** A three-table company does not need them.
- **Streaming, Kafka or change data capture.** A nightly load meets a daily need. Add streaming only when a measured need is missing.
- **Multi-region or highly available designs.** Plan a restore test first. High availability does not replace a backup.
- **Dashboards with twenty charts.** Three numbers the owner reads each week are more useful.

## First paid job

One person can offer a small company a first paid job with a fixed scope: a monthly numbers pack. Write the scope in one page, before any work starts.

- In scope: one nightly export from the shop, one orders table with constraints, the three agreed numbers, one reconciliation against the bookkeeper's monthly totals, one restore test, and the reader role.
- Out of scope: new integrations, a warehouse, streaming, model building and any change to the shop itself.
- Price and delivery date agreed in writing before the work starts.
- Acceptance: the owner and the bookkeeper sign the reconciliation sheet, with every difference explained.

Use the consulting guide to frame the offer: [/business/consulting/](/business/consulting/). For the back-office side of a small company, see [/business/office-automation/](/business/office-automation/). Do not promise income. Describe the work, its scope and its check.

## How to tell this in a data platform interview

Interviewers ask whether you know when not to build. Choosing the small tool is judgement, and you can show it.

Say what you would measure before choosing a tool, such as a report time or a missed load window. Say which measured sign would make you move to a warehouse or to streaming. Then show the reconciliation first, and name the personal data steps: the reader role, the restore test and the 72-hour rule. Finish with one sentence on the cost of the bigger tool: someone must run it, monitor it and explain it.

## References

- [PostgreSQL documentation: pg_dump](https://www.postgresql.org/docs/current/backup-dump.html)
- [PostgreSQL documentation: COPY](https://www.postgresql.org/docs/current/sql-copy.html)
- [PostgreSQL documentation: Row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [GDPR text, Article 4 (definitions), Article 5 (principles), Article 32 (security) and Article 33 (breach notification), as published on gdpr-info.eu](https://gdpr-info.eu/)
- [EUR-Lex: Regulation (EU) 2016/679, the official source](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
