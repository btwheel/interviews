> [!SUMMARY] In 60 seconds
>
> - A data platform engineer owns how data moves, where it is stored and how it stays correct and safe.
> - Read each line of a data platform job post as a signal to measure, a skill to show and a small artifact to build.
> - A 99 percent target over a rolling 90 days allows 21.6 hours of downtime. That number makes the target useful for decisions.
> - The outbox pattern saves a business row and an event row together. Delivery is at-least-once, so consumers must remove duplicates.
> - Research each company before you apply. Keep what is confirmed apart from what you guess.

## Overview

This lesson is your role briefing. It explains what a data platform engineer owns. It shows how to turn any data platform job post into skills you can show. Such posts often list results you can measure, such as uptime, recurring incidents, security incidents and operational load. They also list technical skills. Much of an interview checks whether you can turn those lines into working systems. The systems must keep a platform running. They must stop the same incident from coming back. They must keep data safe. They must cut the manual work that operators do.

You also need to research the company you apply to. Some facts you can confirm from a named source. Other statements are your own guesses. An interview goes better when you know which is which.

By the end you can:

- Name what a data platform engineer owns, and the skill behind each typical result
- Turn a job post line into a signal, a skill and a small artifact
- Separate what is confirmed from what you guess when you talk about a company
- Write a five-line "why this role" note that you can defend in the first interview

## Engineering context

A data platform carries business facts. Many of them cannot be lost or counted twice. An order, a payment, a notification and a user record must reach analytics, risk and product teams. Each one moves along its own path. Each path can fail in its own way. A database save can happen with no event. An event can happen with no database save. A consumer can handle the same message twice. A data warehouse query can scan a table that nobody owns any more. A data warehouse is a large database used for reports and analysis.

A data platform engineer owns the platform that moves and stores this data. That includes pipelines, streams, stores, access rules and the tools other teams use to reach them. You also run it so people do not spend their days fixing it. Here are typical job post lines, translated into skills.

| Typical line | What it means in practice |
|---|---|
| Result: more than 99 percent uptime, rolling 90 days | SLIs (measures) and SLOs (targets) for each pipeline, error-budget tracking, alerts on symptoms such as consumer lag and freshness, runbooks for the top failure modes |
| Result: no recurring incidents of the same type | A postmortem process with action items, one dashboard per failure class, alerts that fire before a user or analyst notices, a review that checks whether an incident class came back |
| Result: no critical security incidents | Least-privilege database roles, read-only connections for analysts and agents, secrets from a vault, an audit trail for every query, deployment templates that are safe without tuning |
| Result: less operational load, for example a quarter less within a year | A measured toil baseline (the manual work you counted before), templated pipelines and manifests, self-service connector or topic provisioning, automated remediation for known failures |
| Skill: batch and streaming platforms that are observable, resilient and efficient | Kafka topics with clear ownership, Kafka Streams or batch jobs with explicit retries and backfills, metrics on throughput, lag, error rate and cost |
| Skill: transactional, analytical and streaming trade-offs | You can say which store, which processing model and which consistency level fits a given query, with numbers |
| Skill: Kubernetes-native and cloud data stacks | Deployments, probes, resource requests, autoscaling on the right metric, managed Kafka and managed PostgreSQL |
| Skill: a data foundation that AI agents can use | A metadata catalog, a vector index with a refresh job, tool permissions enforced outside the prompt, an evaluation loop |
| Skill: version control and CI/CD design | Repositories for pipeline code, automated tests against real infrastructure, environment promotion through reviewed changes |

The table is the core of this lesson. Read the job post you apply to the same way. For each line, write the signal you would measure, the skill it needs and a small artifact that shows the skill. An artifact can be a dashboard, a query, a manifest or a test. You do not need production experience with all of them. You need to show that you understand how they work and what they cost. You also need to show that you can build a small version.

## Technical deep dive

### Results to capabilities

Each of these four results is a measurement. Each measurement needs a source of truth. The uptime result needs a clear definition of availability. "The service responds" is too loose. For a pipeline, availability usually means freshness. Freshness means the newest data in the target is no older than a stated limit. Completeness and correctness are separate measurements. A pipeline can be up and still give wrong results.

Write the result as a list of signals before you design anything:

- Freshness: maximum age of the newest row in the curated table, per source
- Consumer lag: records behind the head of each Kafka partition, per consumer group
- Error rate: failed records divided by processed records, per job
- Completeness: rows in the source minus rows in the target for a bounded time window

Alert on the signal that a user or analyst would feel. Do not alert on CPU. Lag and freshness are closer to the user than CPU is.

```mermaid
flowchart LR
  F["Freshness signal"] --> L["Alert on symptom"]
  L --> R["Runbook for the failure"]
```

*An alert on freshness leads to a runbook, not to a CPU graph.*

> [!KEY] Key idea
>
> Measure what a user or analyst feels, such as freshness and consumer lag. Alert on those signals.

### Error budget arithmetic

A 99 percent availability target over a rolling 90-day window allows 1 percent of 2160 hours. That is 21.6 hours of downtime. A 99.9 percent target allows 2.16 hours. Interviewers like this arithmetic. It turns "99 percent" into a decision. Say you used 15 hours of the budget in week five. Then you stop risky changes until the budget recovers.

```mermaid
flowchart TD
  U["Budget used in rolling 90 days"] --> Q{"Budget left?"}
  Q -->|"Yes"| S["Ship changes"]
  Q -->|"No"| F["Freeze risky changes"]
```

*The remaining budget decides whether risky changes ship.*

A rolling window matters. A rolling window is a 90-day period that moves forward each day. A fixed monthly window lets a bad month reset. That hides a pattern. When a target says "rolling 90 days", keep the window rolling in your dashboards.

> [!ANALOGY] Think of it like
>
> An error budget works like a monthly mobile data plan. You spend it on risky changes. When it runs out, you stop until the next window. The analogy breaks here. A data plan resets on a fixed date. A rolling window never resets all at once.

> [!KEY] Key idea
>
> A stated budget over a rolling window turns an availability percentage into a rule for when to ship.

### Technical competency map

The skills fall into three layers. The data layer covers sources, streams, batches and stores. The platform layer covers Kubernetes, autoscaling, secrets and CI/CD. The AI layer covers the catalog, the index, the gateway and the permissions. Many data platform teams own all three as one platform.

For each layer, name one artifact you could build in a weekend. For the data layer, build a Kafka consumer with an idempotent write. An idempotent write gives the same result when it runs twice. For the platform layer, build a Deployment with probes and a PodDisruptionBudget. A PodDisruptionBudget limits how many pods can stop at once. For the AI layer, build a read-only query tool with an audit log. These three artifacts are your practice plan for the next 14 days.

> [!KEY] Key idea
>
> One small, working artifact per layer proves more than a list of tools.

### Transactional, analytical and streaming trade-offs

Data platform interviews often ask for this comparison. Answer it without notes.

> [!INTERVIEW] In the interview
>
> Expect a question about which store fits a given query. A strong answer names the store, the processing model and the consistency level. It gives a number, such as latency or scan size. Then say why each of the other two is the wrong choice for that query.

| Dimension | Transactional (PostgreSQL) | Analytical (warehouse) | Streaming (Kafka) |
|---|---|---|---|
| Unit of work | One row, one transaction | Scan billions of rows, aggregate | One event, one log entry |
| Layout | Row store, B-tree indexes | Column store, partitions, clustering | Append-only partitioned log |
| Typical latency | Milliseconds | Seconds to minutes | Milliseconds end to end |
| Consistency | ACID within one database | Batch snapshots, eventual freshness | Ordered within a partition, at-least-once by default |
| Failure recovery | WAL replay | Re-run the batch from a checkpoint | Replay from an offset |
| Cost driver | Storage and instance size | Bytes scanned | Partitions, retention, brokers |
| Main risk | Analytics queries slow the primary | Stale data and expensive scans | Duplicates, ordering, consumer lag |

Memorize this sentence. Run analytics away from the main transactional database. Stream the changes you need in near real time. Accept that the warehouse is late by design. In the outbox version of this pattern, the service writes an outbox row. Debezium streams the change. Downstream consumers read it.

```mermaid
flowchart LR
  A["Service writes"] --> P["PostgreSQL primary"]
  P -->|"changes"| K["Kafka stream"]
  K --> W["Warehouse runs analytics"]
```

*Analytics reads the warehouse, not the primary database.*

> [!ANALOGY] Think of it like
>
> A Kafka partition works like a git history that only gets new commits. A consumer keeps its offset, which is its position in the log. It works like a checkout that points at a commit. So it can replay from an older position. The analogy breaks here. Git rewrites history on rebase. A Kafka log is never edited.

> [!KEY] Key idea
>
> Run analytics away from the primary. Stream the changes you need. Accept that the warehouse is late by design.

### Common data platform flows

Four flows come up often. Be ready to go deeper on any one.

1. **Outbox CDC.** CDC means change data capture, which reads database changes as they happen. A service writes a business row and an outbox row in one transaction. Debezium reads the PostgreSQL WAL through a publication. The WAL is the database's write-ahead log of changes. Debezium writes events to Kafka topics. The publication can be insert-only on the outbox table.
2. **Stream dedup and join.** Several source topics feed one topology. A topology is the processing graph of a Kafka Streams app. It removes duplicates with a persistent window store. A window store keeps recent events for a set time. It can hold output with a wall-clock punctuator, which is a timer based on clock time. It adds data with KTable left joins.
3. **Knowledge base refresh.** A scheduled workflow DAG reads a data catalog. It turns each table into one document. It embeds each document, which means it converts the text into numbers for search. Then it upserts the result into a vector index. Upsert means update the row if it exists, or insert it if not. Each run re-embeds only changed tables.
4. **LLM gateway.** Applications send requests to a gateway such as LiteLLM. The gateway applies virtual keys, budgets, cache and spend tracking. Then it calls the model providers. A virtual key is a key that the gateway issues to an app.

> [!ANALOGY] Think of it like
>
> The LLM gateway works like a shared fetch wrapper in a frontend app. Every component calls one function. That function adds the auth header and logs each call. Components do not call fetch directly. The analogy breaks here. The gateway also enforces budgets and quotas. A fetch wrapper usually does not.

### Outbox delivery guarantee

Delivery semantics answer one question. What happens when something fails between a database commit and a consumer's processing? There are three names.

- **At-most-once.** The message can be lost. It is never duplicated. Use this only for metrics you can afford to lose.
- **At-least-once.** The message is never lost. But a retry can duplicate it. Debezium and most Kafka pipelines give you this.
- **Effectively-once.** At-least-once delivery plus idempotent processing. A duplicate then has no visible effect. This is a property of the consumer, not a protocol setting. Kafka transactions give exactly-once only within Kafka. An example is a consume-transform-produce loop, where the output and the offsets commit together.

When an interviewer asks about exactly-once, the strong answer names the boundary. Between Kafka and Kafka, transactions can give exactly-once processing. Between PostgreSQL and Kafka through Debezium, you get at-least-once. So you make the consumer idempotent with the idempotency key.

```mermaid
sequenceDiagram
  participant S as Service
  participant DB as PostgreSQL
  participant D as Debezium
  participant K as Kafka
  participant C as Consumer
  S->>DB: commit order and outbox row
  DB-->>D: WAL change
  D->>K: publish event
  K->>C: deliver event
  C-->>K: commit offset
```

*A restart can resend an event. So the consumer must skip the duplicate by its key.*

> [!ANALOGY] Think of it like
>
> An outbox row works like a delivery note packed in the same box as the goods. If the box leaves, the note leaves with it. The analogy breaks here. The connector can resend a note after a restart. So the receiver must check the note number.

> [!KEY] Key idea
>
> Between PostgreSQL and Kafka, you get at-least-once delivery. So make the consumer idempotent.

### Company research: confirmed or guessed

Research the company before you apply. Read the job post. Read what the company itself has written or presented about its systems. Read any code it has released. Then sort every statement into one of two lists.

- **Confirmed.** A named source from the company states it. Keep the source and its date.
- **Guessed.** You infer it from the job post, from a tool name or from common practice. Say that it is your guess.

A job post tells you what the team wants. It does not tell you what the team has built. A code repository shows that code exists. It does not show that the code runs in production.

> [!ANALOGY] Think of it like
>
> The two lists work like the sources list at the end of a news story. Each claim points to where it came from. A claim with no source is marked as a guess. The analogy breaks here. A news story is judged once as a whole. Here, you sort each claim on its own.

In an interview, say which list a claim comes from when it matters. For example: "The job post names Kafka, so I expect event pipelines. I am guessing that you use change data capture. Is that right?" A guess that you name as a guess turns into a good question.

> [!INTERVIEW] In the interview
>
> Interviewers may ask what you know about their platform. A strong answer names what is confirmed and where you read it. Then it gives one guess, labelled as a guess, and asks the team about it. Naming a gap shows care, not weakness.

> [!KEY] Key idea
>
> Every claim about a company is either confirmed by a source or a guess. Say which one it is.

### Kubernetes operational scope

For many data platform roles, Kubernetes means running workloads more than managing clusters. You should read a Deployment, a Service, a ConfigMap, a Secret and a PodDisruptionBudget. You should explain readiness probes against liveness probes. A probe is a health check that Kubernetes runs on a container. You should explain why requests equal limits gives Guaranteed QoS. QoS is the quality-of-service class that sets which pods are evicted first. You should read a KEDA ScaledObject. KEDA is a tool that scales pods based on events. A gateway deployment is a good example to practise on. It needs a readiness endpoint, a PodDisruptionBudget and a scaling trigger based on request rate.

> [!KEY] Key idea
>
> For workload operation, know probes, requests, a disruption budget and autoscaling.

Cluster creation, node pools and control-plane upgrades can wait, unless the job post asks for them.

## Architecture

The four flows share one platform idea. Data is prepared on its own path, so consumers do not query the main database directly. The diagram shows the flows side by side. Labels that contain parentheses are quoted.

```mermaid
flowchart LR
  subgraph F1["Outbox CDC flow"]
    S1[Service] --> T1["PostgreSQL outbox table"]
    T1 --> D1["Debezium on Kafka Connect"]
    D1 --> K1[Kafka topics]
    K1 --> C1[Consumers]
  end
  subgraph F2["Stream dedup and join"]
    K2[Source topics] --> KS["Kafka Streams topology"]
    KS --> K3[Joined topic]
  end
  subgraph F3["Knowledge base refresh"]
    O1[Data catalog] --> W1["Scheduled workflow DAG"]
    W1 --> V1["Vector index"]
    V1 --> Z1[Data agent]
  end
  subgraph F4["LLM gateway"]
    A1[Applications] --> L1[Gateway]
    L1 --> P1["Model providers"]
  end
```

- Flow 1 is the only one where a database is the source. The outbox row and the business row commit together. So the event exists exactly when the business change exists.
- Flow 2 is a stream-to-stream topology. Its state lives in Kafka Streams state stores. Those stores are backed by changelog topics. So a restarted instance rebuilds its window store from Kafka.
- Flow 3 is a batch loop, not a stream. The catalog is the input. The DAG compares it with a snapshot. Only changed tables are re-embedded. This is a cheap way to keep an index fresh.
- Flow 4 is a gateway. It sits in front of the providers. So cost, quota and model routing are decided in one place. The data agent's model calls can go through it too.

## Code walkthrough

An outbox setup is a good piece of code to study for this role. It is short. It touches the database, the event stream and the consumer contract at once. The files below are a learning example, not production code.

First, the outbox table and the business table are created in the same schema.

```sql
CREATE SCHEMA IF NOT EXISTS "application";

CREATE TABLE "application".outbox
(
    id              uuid        DEFAULT gen_random_uuid() constraint outbox_pk primary key,
    aggregate_id    varchar(50) NOT NULL,
    aggregate_type  varchar(50) NOT NULL,
    idempotency_key varchar(50) NOT NULL,
    payload         jsonb       NOT NULL,
    timestamp       bigint      NOT NULL
);

CREATE TABLE "application".orders
(
    id              bigserial                constraint order_pk primary key,
    user_id         varchar(36)              NOT NULL,
    quantity        numeric,
    price           numeric,
    created_at      timestamp with time zone NOT NULL,
    updated_at      timestamp with time zone
);
```

The outbox columns carry the routing and the consumer contract. `aggregate_type` picks the Kafka topic through the EventRouter. `aggregate_id` becomes the Kafka message key. That keeps all events for one aggregate in one partition, in order. An aggregate is one business object, such as one order. `idempotency_key` is the field a consumer uses to discard a duplicate. The `payload` column is jsonb. So PostgreSQL checks the event body when it is written.

Next, the publication tells PostgreSQL which changes to show to logical decoding. Logical decoding turns the WAL into readable change events.

```sql
SHOW wal_level;

CREATE PUBLICATION dbz_publication FOR TABLE "application".outbox WITH (publish = 'insert');
```

`wal_level` must be `logical` before a logical replication publication can be created. The publication includes only the outbox table, and only inserts. Insert-only is correct for an outbox. Outbox rows are not updated. So the WAL reader never decodes changes to the business table.

Then comes the write path. The business row and the event row commit in one transaction.

```sql
BEGIN;

INSERT INTO "application".orders (user_id, quantity, price, created_at)
VALUES ('example1', 1.00, 14.00, '2030-01-15 12:00:00+00');

INSERT INTO "application".outbox (id, aggregate_id, aggregate_type, idempotency_key, payload, timestamp)
VALUES ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'order.created', '33333333-3333-4333-8333-333333333333', '{"user_id": "example1", "quantity": 1.00, "price": 14.00}', 1894708800000);

COMMIT;
```

If either insert fails, neither row exists. That all-or-nothing rule is the whole point of the pattern. Without it, there are two failures. A service can save the order and then crash before it publishes. The event is lost. Or a service can publish first. Then it announces an order that was never saved.

Here is the same write path in TypeScript with `pg`, so you can run it. This is the code you would write in a service. It shows where the transaction starts and ends.

```ts
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export async function createOrder(userId: string, quantity: number, price: number): Promise<string> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO "application".orders (user_id, quantity, price, created_at)
       VALUES ($1, $2, $3, now())
       RETURNING id`,
      [userId, quantity, price],
    )
    const orderId = rows[0].id
    await client.query(
      `INSERT INTO "application".outbox (id, aggregate_id, aggregate_type, idempotency_key, payload, timestamp)
       VALUES (gen_random_uuid(), $1, 'order.created', $2, $3, $4)`,
      [orderId, crypto.randomUUID(), JSON.stringify({ user_id: userId, quantity, price }), Date.now()],
    )
    await client.query('COMMIT')
    return orderId
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
```

Key lines. The client is taken from the pool once. A transaction must stay on one connection. `RETURNING id` gives the order id. It does this without a second query. The outbox insert uses the same client. So it joins the transaction. The idempotency key is a fresh UUID. The consumer uses it to remove duplicates. The `ROLLBACK` in the catch block makes the pair atomic when something throws. Atomic means both writes succeed, or neither does. The connector configuration turns these rows into topics. Its EventRouter settings map `aggregate_type` to the topic name. They also move `idempotency_key` into a Kafka header.

```json
{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "plugin.name": "pgoutput",
  "publication.name": "dbz_publication",
  "table.include.list": "application.outbox",
  "transforms": "outbox",
  "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
  "transforms.outbox.route.by.field": "aggregate_type",
  "transforms.outbox.route.topic.replacement": "${routedByValue}",
  "transforms.outbox.table.fields.additional.placement": "idempotency_key:header:idempotency-key,timestamp:header:timestamp",
  "tombstones.on.delete": "false"
}
```

Read this excerpt as a list of decisions. The connector reads only the outbox table. It uses pgoutput, which is the built-in decoding plugin. So the database needs no extra plugin. The router sends each event to a topic named after its `aggregate_type`. The idempotency key goes into a header. So the consumer can read it without parsing the payload.

## Practical implementation

This is a planning task. It has one deliverable: a five-line "why this role" note. You should be able to read it aloud in two minutes.

1. Pick the job post you apply to. Copy its result and skill lines into a scratch file, one per line. Do not paraphrase yet.
2. Beside each line, write the signal you would measure, the skill it needs and one small artifact. Use the table in Engineering context.
3. Research the company. Make two lists: confirmed facts with their sources, and your guesses.
4. Write the note in five lines. Cover what the role asks. Cover what you have built that transfers. Cover what you have not built, and how you will close the gap in 14 days. Cover which data platform problem interests you most, and why. Add one question you would ask the team.
5. Read the note aloud. Time it. Cut it to two minutes.

Expected result: a five-line note. Every claim about the company is confirmed or marked as a guess.

Evidence to keep: paste the five lines into your portal notes. Compare the note with your two lists.

### Strategy for 14 days and 21 days

The plan assumes you already know product engineering. You can build small services. The gap is the data platform. Use the 14-day plan if you have two weeks before the first interview. If you have three weeks, extend the same steps to 21 days.

For 14 days, work in this order:

- Days 1 to 2: this lesson, then SQL analytics. Aim to write window functions and anti-joins without notes. An anti-join returns rows from one table that have no match in another.
- Days 3 to 5: PostgreSQL internals. Run EXPLAIN ANALYZE on a table with a million rows. EXPLAIN ANALYZE shows the real query plan and timings. Add one composite index and one partial index. Explain each plan node.
- Days 6 to 8: the outbox flow. Run PostgreSQL, Kafka and Debezium locally with Docker. Write one event. Read it from a topic. Write an idempotent consumer.
- Days 9 to 10: Kafka Streams. Study a dedup topology. Then build a three-line version with a window store and a test.
- Days 11 to 12: Kubernetes operational scope. Deploy a small service with a probe, a PodDisruptionBudget and a KEDA ScaledObject on a local cluster.
- Day 13: observability. Write three PromQL queries for lag, freshness and error rate. PromQL is the Prometheus query language. Write one alert rule that fires on freshness.
- Day 14: mock interview. Answer the five interview questions in this lesson aloud. Then grade each answer against its key points.

For 21 days, spend the extra week on two things. First, the AI platform layer: a data agent and an LLM gateway. Second, CI/CD with Testcontainers. Testcontainers starts real databases in Docker for tests. The 14-day plan leaves these two areas thin.

## Common mistakes

- **Claiming exactly-once for the outbox.** It is not a property of the pattern. Say at-least-once. Name the consumer-side deduplication instead.
- **Naming a company's tools from a guess.** If no source states the warehouse, orchestrator or vector store, ask.
- **Treating a repository as production use.** A fork or a demo shows that code exists and nothing more.
- **Reading a job post as a full tool list.** Many lines are concepts. Do not invent a stack from them.
- **Answering the results with tools instead of measurements.** "I would use Prometheus" is weak. "I would alert on consumer lag above five minutes for the outbox topic, and track a 30-day error budget" is strong.
- **Ignoring the date of a source.** Systems change. Cite the date. Do not treat old information as current.
- **Overstating your experience.** If you have no production Kafka, CDC, warehouse or Kubernetes experience, say so. Then show the transferable work: reliability, releases, production debugging. Interviewers respect a clear gap more than a vague claim.

## What you can skip

- **Frontend depth.** This is platform work. A frontend background helps with dashboards and tooling. It does not help with the platform itself.
- **Stacks for other specialties.** Model training, quantitative research and similar areas are different jobs. Skip them unless the job post names them.
- **Every tool on a long list.** Learn one tool per layer well. Know what problem the others solve.

## References

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Debezium documentation](https://debezium.io/documentation/)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [Kubernetes documentation](https://kubernetes.io/docs/)
