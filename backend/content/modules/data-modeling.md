## The idea in one minute

A data model is a set of promises. A foreign key promises that a referenced row exists. A unique constraint promises that two rows never claim the same value. A check constraint promises that an amount is never negative. The application will break some of these promises eventually, through a bug, a script or a second service, so the database should keep the ones that matter most.

Design in two passes. First, model the facts, the keys and the constraints, which change rarely. Second, check the model against the queries it must serve, because the access pattern decides whether a normalised schema, a denormalised one or a different store is right. Do the passes in that order, because a schema shaped by early queries is hard to change later.

## How it works

Normalisation stores each fact once. Third normal form removes most update anomalies: a customer's address lives in one row, so changing it cannot leave two addresses that disagree. Constraints make the rules explicit:

```sql
CREATE TABLE transfers (
  id           uuid PRIMARY KEY,
  from_acct    uuid NOT NULL REFERENCES accounts (id),
  to_acct      uuid NOT NULL REFERENCES accounts (id),
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency     char(3) NOT NULL,
  client_ref   text NOT NULL,
  UNIQUE (from_acct, client_ref),
  CHECK (from_acct <> to_acct)
);
```

The `UNIQUE (from_acct, client_ref)` line is the database enforcing a rule that an idempotent API depends on. Application code can skip a check under concurrency; the constraint cannot be skipped.

Denormalisation is a deliberate copy. You store a derived value, such as an order total or a follower count, to make a read cheap. The copy must be maintained by the same transaction that changes its source, or by a job that recomputes it.

Migrations change a live schema while old and new code run side by side. The expand and contract pattern, which Martin Fowler calls parallel change, keeps each step safe:

```text
1. Expand     add the new column, nullable; deploy code that writes both columns
2. Backfill   fill old rows in batches, with a pause between batches
3. Switch     read the new column behind a flag; compare results for a week
4. Enforce    add the NOT NULL or CHECK as NOT VALID, then VALIDATE it
5. Contract   stop writing the old column; drop it after the rollback window
```

## Choices and trade-offs

| Store | Strong at | Choose it when |
| --- | --- | --- |
| PostgreSQL (relational) | Joins, constraints, transactions, flexible queries | Facts are related and must stay consistent |
| Document store | Reading one aggregate that is always fetched whole | The access pattern is one document per request |
| Key-value | Very fast lookups by a single key | Reads and writes both use one known key |
| Wide-column | Very high write volume with known partition keys | Queries are fixed in advance and scale is large |
| Search index | Full-text relevance, faceting, fuzzy matching | Users search text, and the source of truth lives elsewhere |

Start with PostgreSQL unless a specific access pattern rules it out. Most teams underestimate how much relational constraints and transactions save them.

## Where it breaks

- **A column goes NOT NULL in one step.** Symptom: the migration fails, or old instances write nulls during the rollout. Cause: the old code still runs. Fix: expand, backfill, then add a CHECK as NOT VALID and validate it.
- **A counter drifts.** Symptom: a displayed total differs from the sum of its rows. Cause: one code path increments the counter and another, such as deletion, forgets it. Fix: update the counter in the same transaction, and run a recompute job that reports any difference.
- **Missing foreign keys.** Symptom: orphan rows that point at deleted parents, found months later in a report. Fix: add the constraint, clean the orphans first, and add a daily check that counts them.
- **Destructive migration with no rollback.** Symptom: a rollback needs a column that was already dropped. Fix: drop only in the contract step, after the rollback window has closed.
- **A document store for relational questions.** Symptom: most queries join in application code and take seconds. Cause: the access pattern changed after the schema was chosen. Fix: plan the move to a relational store, or add the query's read model.

## What AI gets wrong here

- **It normalises everything to the highest form.** Catch it by listing the three most frequent queries and their latency targets, then checking the model against them.
- **It puts all validation in application code.** Catch it by inserting an invalid row with plain SQL. If the insert succeeds, the rule is not enforced.
- **It writes one migration that renames a column.** Catch it by running the migration against a copy while the previous application version is still serving requests.
- **It picks a document store because the JSON looks like the API.** Catch it by writing the access patterns first, then choosing the store.
- **It names foreign keys without indexes on them.** Catch it by checking that each referencing column has an index when deletes or joins use it.

## In the interview

Answer in about 75 seconds. Name the entities and the keys first. Then state the two or three constraints that protect the business rules. Ask for the top access patterns before you choose a store. Finish with the migration: how you would add the new field to a live system without a freeze.

A strong closing line: "I would enforce the invariant in the database, and I would ship the schema change in expand and contract steps, so either version of the code can run at any time."
