> [!SUMMARY] In 60 seconds
>
> - An orchestrator decides when each batch step runs. It also retries steps, stops later steps when one fails, and reruns past dates. The real data work happens in the tasks.
> - A task must be idempotent before you retry it. Idempotent means that running it twice gives the same result as running it once. To get this, overwrite a partition, upsert by key, or switch a pointer after all writes succeed.
> - A DAG is an ordered graph of tasks. A run is one execution for one logical date.
> - A backfill needs a set date range, the same code as the daily job, and a concurrency limit.
> - Use an event trigger instead of a sensor when the producer publishes an event.
> - Protect the source with pools, small page sizes and checkpoints. Measure freshness, not task duration.

## Overview

A batch pipeline runs on a schedule. It reads a fixed input, writes an output, and then stops. An orchestrator is a scheduling tool. It decides when each step runs and in what order. It also decides how often to retry a failed step, what to do when a step fails, and how to rerun past dates. The orchestrator does no data work itself. The tasks do the data work. How you design the tasks decides whether a rerun is safe.

This lesson covers the ideas an interviewer expects. These are: directed acyclic graphs (DAGs, a graph of steps with no loops), dependencies, retries with backoff (waiting longer between each retry), idempotent tasks, catch-up and backfill, sensors versus event triggers, SLAs, concurrency limits and task granularity. It then uses two examples. One is the knowledge base refresh behind a data agent. The other is a nightly batch job that reads pages with keyset pagination (reading the next rows after the last id). It also shows a small DAG and a small batch job in code.

By the end you can:

- Write a DAG with retries, timeouts and idempotent tasks
- Plan a backfill that does not double count
- Explain snapshot diffing and when it avoids reprocessing
- Choose between a sensor and an event trigger for a given dependency
- Size tasks and concurrency so a batch job does not overload the source database

## Engineering context

Batch work is common in a fintech data platform. A nightly job calculates daily active users. An hourly job loads new trades from the transactional store. A weekly job checks that two ledgers match. Each job has the same failure types. A source is late. A network call times out. A deploy changes the output format. A bug means the last 90 days must be rebuilt.

Without an orchestrator, these jobs run from cron (a simple timer that starts jobs). People then find the failures. With an orchestrator, the scheduler records each run. It retries temporary failures. It stops downstream steps when an upstream step failed. It also gives one place to see what ran. The orchestrator is not the reliability feature. Reliability comes from idempotent tasks. The orchestrator can then retry them safely.

## Technical deep dive

### DAGs, tasks and dependencies

A DAG (directed acyclic graph) is a set of tasks and edges. An edge means "run after". Acyclic means there are no loops. No task can depend on itself, directly or through other tasks. The orchestrator uses the graph to find ready tasks. A task is ready when all its upstream tasks (the tasks before it) succeeded.

Three terms are often confused:

| Term | Meaning | Example |
| --- | --- | --- |
| DAG | The whole graph, with a schedule | `kb_refresh_nightly` |
| Task | One unit of work, with one attempt at a time | `embed_changed_tables` |
| Run (or DAG run) | One execution of the DAG for one logical date | The run for 2026-12-21 |

The logical date (also called the data interval) is the period a run is about. A run for 21 December processes data for 21 December. This is true even if it starts on 22 December. Logical dates make backfills and reruns precise. A run for a past date uses the same code. It also reads the same input interval.

> [!ANALOGY] Think of it like
>
> Think of a recipe card. Each step waits for the step before it. The cake is frosted only after it is baked. The analogy breaks down because a recipe is written once. A DAG runs every night for a logical date, and it can be backfilled later.

```mermaid
flowchart LR
  A["extract"] --> B["embed changed tables"]
  B --> C["commit snapshot"]
```

*A task runs only after its upstream task succeeded.*

A TaskFlow DAG (Airflow's style of writing tasks as Python functions). Each task runs after the task it depends on:

```python
from datetime import datetime

from airflow.decorators import dag, task


@dag(schedule="0 2 * * *", start_date=datetime(2026, 1, 1), catchup=False)
def kb_refresh_nightly():
    @task
    def extract(ds=None):
        return f"exports/{ds}.parquet"

    @task
    def embed_changed_tables(path: str):
        print(f"embedding {path}")

    embed_changed_tables(extract())


kb_refresh_nightly()
```

> [!KEY] Key idea
>
> A DAG is an ordered graph of tasks, and a run is one execution of it for one logical date.

### Retries and backoff

A task fails for temporary reasons. Examples are a timeout, a dropped connection or a throttled API (an API that limits how many requests you can send). Retries fix these failures. The rule is simple. Retry only tasks that are idempotent. Otherwise, the retry duplicates work.

| Setting | Purpose | Typical value |
| --- | --- | --- |
| `retries` | Number of attempts after the first failure | 2 to 5 for network calls |
| `retry_delay` | Wait before the first retry | Minutes, not seconds |
| Exponential backoff | Each wait is longer than the previous one | Doubling, with a cap |
| Jitter | Adds random time to each wait, so many retries do not arrive together | Full jitter on client libraries |
| `execution_timeout` | Stops a hung task (a task that is stuck and makes no progress) | Longer than the normal p99 duration (the time 99 out of 100 runs finish within) |

A retry storm is an outage. It happens when every failed task retries at once against the same source. Backoff with jitter and a concurrency limit prevent it.

```mermaid
flowchart TD
  A["Attempt fails"] --> B{"Retryable with attempts left?"}
  B -->|"yes"| C["Wait with backoff and jitter"]
  C --> D["Attempt again"]
  B -->|"no"| E["Mark failed and alert"]
```

*Retries only make sense when the task is idempotent.*

> [!WARNING] Watch out
>
> Adding `retries` to a task that appends rows makes duplicate rows on every retry. Check how the task writes data before you raise the retry count.


Task-level retry settings in Airflow 2.x (set on one task):

```python
from datetime import timedelta

from airflow.decorators import task


@task(
    retries=4,
    retry_delay=timedelta(minutes=2),
    retry_exponential_backoff=True,
    max_retry_delay=timedelta(minutes=30),
    execution_timeout=timedelta(hours=1),
)
def fetch_rates() -> str:
    return "fetched"
```

> [!KEY] Key idea
>
> Retry only idempotent tasks. Use backoff, jitter and a timeout. Then retries do not duplicate work or flood the source.

### Idempotent tasks

A task is idempotent when running it twice gives the same final state as running it once. This is the most important property of a batch task. Retries and reruns depend on it.

> [!ANALOGY] Think of it like
>
> Think of a light switch set to on. Pressing on twice leaves the light on. A counter that adds one per press does not work that way. The analogy breaks down because a switch has only two states. A batch output can depend on source data that changed between runs.

Patterns that are idempotent:

- Overwrite a partition. The task writes the output for one logical date. It replaces what was there before.
- Upsert by key. Use `INSERT ... ON CONFLICT` or `MERGE` on a business key. Add a check on the version number.
- Write to a new versioned location. Then switch a pointer (a reference to the current data) in one step, when all writes succeed.

Patterns that are not idempotent:

- Append rows to a table with no key or partition boundary.
- Send an email or call a payment API without an idempotency key (a unique id that stops a repeated request from counting twice).
- Increment a counter in place.

Side effects outside the database need their own key. A side effect is an action with an effect outside the task, such as sending a message. An index write must use the table id as its key. Then a second write replaces the first.

An upsert keyed on the table id. It writes only when the content hash (a fingerprint of the content) changed:

```sql
INSERT INTO kb_table_index (table_id, content_hash, indexed_at)
VALUES ($1, $2, now())
ON CONFLICT (table_id) DO UPDATE
SET content_hash = EXCLUDED.content_hash,
    indexed_at   = EXCLUDED.indexed_at
WHERE kb_table_index.content_hash IS DISTINCT FROM EXCLUDED.content_hash;
```

> [!KEY] Key idea
>
> A task is safe to rerun when one run and many runs leave the same final state. Overwrite a partition, upsert by key, or switch a pointer.

### Catch-up and backfill

Catch-up is the scheduler creating runs for dates that were missed. For example, the scheduler was down for three days. A DAG with `catchup=True` creates all missed runs at once. This can overload the source. Most production DAGs use `catchup=False`. They run backfills on purpose.

> [!WARNING] Watch out
>
> Setting `catchup=True` on a DAG with an old `start_date` creates every missed run at once. Changing the start date of a live DAG can start months of runs against the source.

A backfill reruns the DAG for a range of past logical dates. Follow these rules:

- Run the dates in order when one date depends on the previous one, such as a running balance. Run them in parallel when they are independent, such as daily counts.
- Limit concurrency with `max_active_runs`. Then backfill runs do not compete with the daily run for the source.
- Use the same code as the daily run. A separate backfill script drifts away from the daily job over time.
- Count the rows in the output after the backfill. Compare them with the raw input for the same period. A double count shows up as more rows than expected.

A daily DAG without catch-up, and a backfill from the command line for a fixed range:

```bash
airflow dags backfill \
  --start-date 2026-01-01 \
  --end-date 2026-01-31 \
  --max-active-runs 2 \
  kb_refresh_nightly
```

> [!KEY] Key idea
>
> Backfills should be deliberate. Use a set date range, the same code as the daily job, and a concurrency limit.

### Sensors versus event triggers

A dependency on something outside the DAG can be written in two ways.

- A sensor is a task that waits until a condition is true. An example is a file exists, or a table has a partition for the date. It checks again and again (polls), or it reschedules itself. It holds a slot while it waits, unless it is deferrable (it can give up its slot while it waits). Use a sensor when the producer has no event to publish.
- An event trigger starts the DAG when a message arrives. Examples are a Kafka event, a webhook or a dataset update. It needs a reliable event source. It also needs a way to handle events that arrive twice.

> [!INTERVIEW] In the interview
>
> Expect a question on how a job knows its input is ready. A strong answer compares a sensor with an event trigger. It names the cost of a waiting slot. It says that a repeated event must be handled by an idempotent task.

Prefer event triggers when the producer already publishes an event. Use sensors when you cannot change the producer.

A file sensor that frees its slot between checks. Use it when the producer writes no event:

```python
from airflow.sensors.filesystem import FileSensor

wait_for_export = FileSensor(
    task_id="wait_for_export",
    filepath="/data/exports/{{ ds }}/done.flag",
    poke_interval=300,
    timeout=6 * 60 * 60,
    mode="reschedule",
)
```

> [!KEY] Key idea
>
> Prefer an event trigger when the producer publishes one. Use a sensor, in reschedule mode, only when you cannot change the producer.

### SLAs and freshness

An SLA (service level agreement for a job) is a deadline. For example: "the daily table is complete by 06:00". An SLA miss is a signal, not a failure. It should alert the owner before the consumer notices. A freshness SLI (the age of the latest successful output) is more useful for consumers. It measures what they see. Task durations do not show that.

Note on Airflow: older versions had an `sla` argument for each task. Recent versions removed it. They use other alerts instead. Check your version before you rely on it.

A freshness check. It measures the age of the latest successful output:

```sql
SELECT
    now() - max(loaded_at)                       AS freshness_age,
    now() - max(loaded_at) > interval '6 hours'  AS breached
FROM marts.daily_kb_snapshot
WHERE status = 'succeeded';
```

> [!KEY] Key idea
>
> Measure freshness, the age of the latest good output. Consumers feel this. They do not feel task durations.

### Concurrency limits

The orchestrator can start many tasks at once. The source database cannot always serve them all. Three limits protect the source:

- Pools: a named set of slots, for example `oltp_replica` with 4 slots. Tasks that read the replica (a copy of the database used for reads) take one slot each.
- `max_active_tasks` per DAG and `max_active_runs` for overlapping runs. These limit how many tasks and runs run together.
- Rate limits on external APIs, enforced in the client code with a token bucket (a counter that refills over time and limits requests).

> [!ANALOGY] Think of it like
>
> Think of four reserved parking spaces for one tour group. Extra cars wait on the street instead of blocking the lot. The analogy breaks down because a parking space is free as soon as a car leaves. A database pool slot stays busy for as long as a slow query runs.

A batch job that reads the OLTP database (the live database that the app uses) should read in pages with a key, as in the keyset example. Use a small page size. Add a short sleep if the database is under load.

A task that takes one slot of the oltp_replica pool, which has four slots:

```python
from airflow.decorators import task


@task(pool="oltp_replica", pool_slots=1)
def read_page(last_id: int) -> None:
    print(f"reading the page after id {last_id}")
```

> [!KEY] Key idea
>
> Limit how many tasks can hit the source at once. Use pools and small page sizes.

### Task granularity

Too few tasks make a monolith. One task runs for 6 hours. It fails at hour 5 and restarts from zero. Too many tasks make the scheduler slow and the graph hard to read. A reasonable granularity:

- One task per independent output, or per natural unit of work. Examples: one table, one date partition, or one batch of 500 documents.
- Each task writes its output to storage. It does not write to the orchestrator's metadata. Large values in task metadata slow the scheduler and fill its database. XCom is the way Airflow passes values between tasks. Keep these values small.
- A failure in one task should not force a rerun of tasks that already gave valid output.

One mapped task (one task for each item in a list) for each changed table. Each writes its own output:

```python
from datetime import datetime

from airflow.decorators import dag, task


@dag(schedule="0 3 * * *", start_date=datetime(2026, 1, 1), catchup=False)
def embed_tables():
    @task
    def list_changed_tables() -> list[str]:
        return ["orders", "trades", "accounts"]

    @task
    def embed(table_name: str) -> None:
        print(f"embedding {table_name}")

    embed.expand(table_name=list_changed_tables())


embed_tables()
```

> [!KEY] Key idea
>
> Split work by independent output. Then a failure reruns only the part that failed.

### Staggering nightly jobs

Nightly jobs that share a database or an index should not start at the same moment. A data agent's nightly order (knowledge base refresh, then memory cleanup, then promotion) is a chain of dependencies. The chain also keeps the heavy jobs apart. Staggering is simple to reason about. Each job waits for the previous one to finish. Each job has its own SLA.

A fixed schedule where each job waits for the one before it:

```text
Earliest start   Job                   Waits for
01:00            kb_refresh_nightly    nothing
02:00            memory_cleanup        kb_refresh_nightly to succeed
03:00            promotion             memory_cleanup to succeed
```

> [!KEY] Key idea
>
> Chain dependent jobs on purpose. Each job gets its own SLA. No two heavy jobs compete for the same source.

### Snapshot diffing

Snapshot diffing avoids reprocessing input that did not change. Keep a hash of each input item from the previous run. A hash is a short fingerprint of the content. On the next run, compute the hash for each item. Reprocess only the items whose hash changed. Hash only the fields that affect the output. A timestamp that changes on every touch makes every item look changed. So leave such fields out of the hash.

A knowledge base refresh can use this pattern. Each run compares the catalog with the previous snapshot. It re-embeds only the tables whose metadata changed.

```mermaid
flowchart LR
  A["Load rows"] --> B["Hash picked fields"]
  B --> C{"Hash equals previous?"}
  C -->|"no"| D["Upsert and store new hash"]
  C -->|"yes"| E["Skip"]
```

*Only changed items reach the expensive step.*

Hash only the fields that change the output. Then reprocess the items whose hash moved:

```python
import hashlib
import json


def content_hash(row: dict, fields: tuple[str, ...]) -> str:
    picked = {f: row[f] for f in fields}
    return hashlib.sha256(json.dumps(picked, sort_keys=True).encode()).hexdigest()


def changed_items(rows: list[dict], previous: dict[str, str], fields: tuple[str, ...]):
    hashes = {r["id"]: content_hash(r, fields) for r in rows}
    changed = [r for r in rows if hashes[r["id"]] != previous.get(r["id"])]
    return changed, hashes
```

> [!KEY] Key idea
>
> Hash only the fields that change the output. Move the snapshot only after the writes commit.

## Architecture

```mermaid
flowchart LR
  A["KB refresh DAG"] --> B["Export catalog snapshot"]
  B --> C["Diff against previous snapshot"]
  C --> D["Embed changed tables"]
  D --> E["Upsert into vector index"]
  E --> F["Commit snapshot pointer"]
  F --> G["Memory cleanup and dedup"]
  G --> H["Promotion candidates"]
```

- The KB refresh DAG is the first link. The later jobs read its output. So the chain is an explicit dependency, not a time guess.
- The diff step limits the expensive work (embedding) to the changed items.
- The upsert is idempotent by table id. So a retry after a partial failure does not duplicate documents.
- The snapshot pointer moves only after all upserts succeed. A failed run leaves the previous snapshot as the reference.
- Promotion creates candidates only. A reviewer approves them. So a bad batch never reaches the live memory.

## Code walkthrough

### Industry example: an Airflow 2.x TaskFlow DAG

This DAG uses the TaskFlow API from Airflow 2.x. The same ideas apply to other orchestrators. Airflow 3 moves these imports to the `airflow.sdk` namespace. So check the current docs for the version you run. The helper module `kb_lib` is a placeholder for the real work.

```python
from datetime import datetime, timedelta

from airflow.decorators import dag, task

import kb_lib

DEFAULT_ARGS = {
    "owner": "data-platform",
    "retries": 3,
    "retry_delay": timedelta(minutes=5),
    "retry_exponential_backoff": True,
    "max_retry_delay": timedelta(minutes=30),
    "execution_timeout": timedelta(minutes=45),
}


def chunked(items: list[int], size: int):
    for start in range(0, len(items), size):
        yield items[start:start + size]


@dag(
    dag_id="kb_refresh_nightly",
    schedule="0 2 * * *",
    start_date=datetime(2026, 1, 1),
    catchup=False,
    max_active_runs=1,
    default_args=DEFAULT_ARGS,
    tags=["industry-example"],
)
def kb_refresh_nightly():
    @task
    def diff_snapshot(ds: str) -> list[int]:
        return kb_lib.changed_table_ids(run_date=ds)

    @task(retries=5)
    def embed_and_upsert(table_ids: list[int], ds: str) -> int:
        count = 0
        for batch in chunked(table_ids, 50):
            kb_lib.upsert_documents(batch, run_date=ds)
            count += len(batch)
        return count

    @task
    def commit_snapshot(ds: str, upserted: int) -> None:
        kb_lib.commit_snapshot(run_date=ds, upserted=upserted)

    changed = diff_snapshot()
    upserted = embed_and_upsert(changed, ds="{{ ds }}")
    commit_snapshot(ds="{{ ds }}", upserted=upserted)


kb_refresh_nightly()
```

Key lines:

- `catchup=False` and `max_active_runs=1` stop a backlog from flooding the source. They also stop two refreshes from running at once.
- `retry_exponential_backoff` and `max_retry_delay` spread the retries out. The embedding task has extra retries. The external call is the most likely to fail.
- `chunked` splits the work into small batches. A failure retries one batch of 50, not the whole list.
- `upsert_documents` must key each write by table id. So a retry of a batch replaces the same documents.
- `commit_snapshot` runs last. It moves the pointer only after every batch succeeded. This is the atomic switch (one step that either fully happens or does not) from the idempotency section.
- The DAG passes only small values between tasks: ids and counts. The changed documents live in the index, not in task metadata.

### A TypeScript batch job: keyset pagination, checkpoints and snapshot diff

This job reads a catalog export in pages. It uses keyset pagination, which reads each page after the last id seen. It computes a content hash for each table. It upserts only the changed tables. It saves a checkpoint (a saved position) in the same transaction as the snapshot write. A transaction groups writes so they all succeed or all fail. The job runs on Node.js 20+ with the `pg` package. The `upsert` callback stands in for the index write.

Tables used by the job:

```sql
CREATE TABLE IF NOT EXISTS catalog_export (
  id          bigint PRIMARY KEY,
  fqn         text   NOT NULL,
  description text   NOT NULL DEFAULT '',
  owner       text   NOT NULL,
  columns     jsonb  NOT NULL,
  updated_at  timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS kb_snapshot (
  table_id     bigint PRIMARY KEY,
  content_hash text   NOT NULL,
  indexed_at   timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS batch_checkpoint (
  job        text PRIMARY KEY,
  last_id    bigint NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

The job:

```ts
import { createHash } from "node:crypto";
import { Pool } from "pg";

type CatalogTable = {
  id: number;
  fqn: string;
  description: string;
  owner: string;
  columns: { name: string; type: string; description: string }[];
  updated_at: string;
};

const JOB = "kb_refresh";
const PAGE_SIZE = 500;

export type Upsert = (table: CatalogTable) => Promise<void>;

// updated_at is left out on purpose: a touch with no content change must not re-embed.
export function contentHash(t: CatalogTable): string {
  const canonical = JSON.stringify({
    fqn: t.fqn,
    description: t.description,
    owner: t.owner,
    columns: [...t.columns].sort((a, b) => a.name.localeCompare(b.name)),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

async function readPage(pool: Pool, afterId: number): Promise<CatalogTable[]> {
  const { rows } = await pool.query<CatalogTable>(
    `SELECT id, fqn, description, owner, columns, updated_at
       FROM catalog_export
      WHERE id > $1
      ORDER BY id
      LIMIT $2`,
    [afterId, PAGE_SIZE],
  );
  return rows;
}

export async function runKbRefresh(pool: Pool, upsert: Upsert) {
  const saved = await pool.query<{ last_id: string }>(
    `SELECT last_id FROM batch_checkpoint WHERE job = $1`,
    [JOB],
  );
  let afterId = saved.rows.length ? Number(saved.rows[0].last_id) : 0;
  let changed = 0;
  let unchanged = 0;

  for (;;) {
    const page = await readPage(pool, afterId);
    if (page.length === 0) break;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const table of page) {
        const hash = contentHash(table);
        const prev = await client.query<{ content_hash: string }>(
          `SELECT content_hash FROM kb_snapshot WHERE table_id = $1`,
          [table.id],
        );
        if (prev.rows[0]?.content_hash === hash) {
          unchanged++;
          continue;
        }
        await upsert(table);
        await client.query(
          `INSERT INTO kb_snapshot (table_id, content_hash, indexed_at)
           VALUES ($1, $2, now())
           ON CONFLICT (table_id)
           DO UPDATE SET content_hash = EXCLUDED.content_hash, indexed_at = now()`,
          [table.id, hash],
        );
        changed++;
      }
      afterId = page[page.length - 1].id;
      await client.query(
        `INSERT INTO batch_checkpoint (job, last_id)
         VALUES ($1, $2)
         ON CONFLICT (job)
         DO UPDATE SET last_id = EXCLUDED.last_id, updated_at = now()`,
        [JOB, afterId],
      );
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    if (page.length < PAGE_SIZE) break;
  }

  await pool.query(`DELETE FROM batch_checkpoint WHERE job = $1`, [JOB]);
  return { changed, unchanged };
}
```

Key lines:

- Keyset pagination (`WHERE id > $1 ORDER BY id LIMIT $2`) reads each page through the primary key index. An index is a lookup structure, and the primary key is its main one. OFFSET reads and throws away every earlier row. So its cost grows with the page number.
- The checkpoint is written in the same transaction as the snapshot rows of its page. After a crash, the job resumes from the last committed page. At most one page is reprocessed.
- `upsert` runs before the snapshot row is written. If the commit fails after the index write, the next run upserts the same table again. So the upsert must be keyed by `table.id`. This is at-least-once (each item may run more than once, but none is skipped) with an idempotent write.
- The checkpoint row is deleted at the end. A checkpoint exists only while a run is in progress. So the next nightly run starts from id 0.
- The hash ignores `updated_at`. It sorts the columns, so the hash does not change when the export order changes.
- Tables removed from the catalog keep their snapshot rows in this version. A complete version also deletes snapshot rows that were not seen in the run. Add a run marker to do that.

## Practical implementation

Goal: run a checkpointed batch job locally. Prove that it resumes after a crash and skips unchanged tables. Related lab: `lab-backend`.

1. Start a local PostgreSQL 16 instance. Create the three tables from the walkthrough. Insert 1,200 rows into `catalog_export` with `generate_series` (a function that makes a list of numbers). Give each row a short description and two columns.
2. Write `upsert` as a function. It adds one line to a log file for each call. This lets you count the calls.
3. Run `runKbRefresh` once. Record `changed`, `unchanged` and the number of upsert calls. Expect 1,200 changed and 0 unchanged.
4. Run it again without changing data. Expect 0 changed, 1,200 unchanged and no new upsert calls.
5. Change the description of 10 tables. Run again. Expect exactly 10 changed and 10 upsert calls.
6. Simulate a crash. Insert `throw new Error("boom")` in `upsert` when the table id is 700. Run the job. Confirm that `batch_checkpoint` holds the last committed id. Remove the throw and run again. Confirm the job resumes from that id and completes.

Expected result: the second and third runs call upsert only for changed tables. The crash test resumes from the last committed page.

Evidence to paste: the three summary objects from steps 3 to 5, the number of upsert calls from step 5, and the `batch_checkpoint` row you saw after the crash in step 6.

## Common mistakes

- **Retrying a non-idempotent task.** A retry appends duplicate rows or resends a message. Instead, make each task overwrite a partition or upsert by key. Do this before you add retries.
- **Using OFFSET for batch pagination.** The database reads and throws away every skipped row. So later pages are slow. Instead, page by key (`WHERE id > lastId ORDER BY id LIMIT n`) and index the key.
- **Running catch-up on a long gap without limits.** A backlog of 90 daily runs hits the source at once. Instead, set `catchup=False` for normal DAGs. Backfill in a set range with a concurrency limit.
- **Putting the whole pipeline in one task.** A 6-hour monolith restarts from zero on failure. Instead, split by independent output and by date partition. Write each output to storage.
- **Passing large data between tasks through the orchestrator.** It fills the metadata database and slows the scheduler. Instead, pass ids and counts. Write the data to storage.
- **Hashing fields that change on every touch.** Every item looks changed, so the snapshot diff saves nothing. Instead, hash only the fields that affect the output.
- **Advancing the snapshot before the writes succeed.** A failure leaves the index and the snapshot out of step. Later runs then skip the missing items. Instead, move the snapshot pointer or checkpoint only after the writes commit.
- **Ignoring concurrency toward the source.** Many parallel tasks overload the OLTP database during business hours. Instead, use pools, `max_active_tasks` and small page sizes. Schedule heavy jobs outside peak hours.

## What you can skip

- **Airflow executor internals.** An executor is the part that runs tasks. Celery, Kubernetes and local executors differ in operations, not in the concepts of this lesson. Skip the scheduler and executor code.
- **Spark tuning.** Spark is a tool for large data jobs. Partitioning, shuffle and memory settings matter for large transforms. This lesson stops at the orchestration layer.
- **DAG versioning and serialization.** Know that a changed DAG can change the meaning of old runs. Skip the storage format of DAG definitions.
- **Vendor-specific sensors and operators.** Learn the sensor and trigger categories. An operator is a task type. The exact operator names change with the provider package version, which is the add-on that supplies them.

## References

- [Apache Airflow documentation](https://airflow.apache.org/docs/)
- [Apache Airflow: DAGs and tasks concepts](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html)
- [PostgreSQL current documentation: SELECT, LIMIT and OFFSET](https://www.postgresql.org/docs/current/queries-limit.html)
- [PostgreSQL current documentation: INSERT ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)
- [node-postgres (pg) documentation](https://node-postgres.com/)
