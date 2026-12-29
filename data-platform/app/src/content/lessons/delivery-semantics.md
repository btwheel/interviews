> [!SUMMARY] In 60 seconds
>
> - A consumer can crash after it reads, after it writes, or before it saves its offset. The commit order decides what the crash does.
> - At-most-once commits first, so a crash can lose an event. At-least-once processes first, so a crash can repeat an event.
> - Effectively once is at-least-once delivery plus a side effect that is safe to repeat. A side effect is a change the consumer makes, such as a balance update.
> - A `processed_events` row, written in the same database transaction as the side effect, is the usual way to make it safe. A transaction is a group of database changes that either all save or all cancel.
> - Kafka exactly-once covers only work that stays inside Kafka. Database and API writes still need deduplication in the consumer. Deduplication means skipping an event the consumer has already handled.
> - Retries and a DLQ need a limit on attempts, an alert, and a replay that keeps the original event id. A DLQ (dead-letter queue) holds events that failed every retry.

## Overview

A consumer reads events from a broker. A broker is the server that stores and delivers messages. The consumer can fail at almost any point: after it reads a message, during the database write, or after the write but before it saves the offset. An offset is the position number of a message in a partition. The delivery semantic you choose decides which failures lead to a lost event, a duplicated event, or neither. Most data platform bugs in event pipelines come from a wrong assumption about this, not from the broker itself.

This lesson defines the three delivery semantics by when the consumer commits its position. A commit saves that position. It then shows how to turn at-least-once delivery into "effectively once" processing with an idempotent consumer. An idempotent consumer gives the same result when it gets the same event twice. It also shows how to design retries and a dead-letter queue (DLQ) without breaking the processing guarantees. It explains why a common "exactly-once" claim about the outbox pattern needs correction.

By the end you can:

- Explain at-most-once, at-least-once and effectively-once by offset commit order.
- Design an idempotent consumer with a `processed_events` table, written in the same database transaction as the side effect.
- Design retry topics and a DLQ, and state the replay rules for each.
- Say what Kafka exactly-once (EOS) does and does not cover.
- Review a typical outbox (a table that stores events before they go to Kafka) and consumer setup, and name its gaps.

## Engineering context

Take a deposit notification. A payments service publishes `deposit.settled` for a user's deposit of 500.00 TRY. Three consumers read it: the ledger, the push notification service, and the analytics warehouse loader. Each consumer must react once. A ledger is the record of balances. If the ledger credits the user twice, the balance is wrong. If the push consumer misses the event, the user gets no notification, but the balance is still correct. The two failures have different costs, so the consumers need different guarantees.

Network calls, pod restarts, rebalances and database failovers happen during normal operation. A pod is one running container in Kubernetes. A rebalance is when Kafka moves partitions between consumers. A failover is when a backup database takes over. A consumer that commits its offset after processing will see some events twice after a crash. A consumer that commits before processing will sometimes lose events. Neither is a bug in the broker. Both are the expected result of the commit order you chose. So the design question is which failure you can tolerate, and how you make the duplicate case safe.

For fintech-type workloads (trades, orders, deposits, push events, user profile changes), the usual rule is simple. Never lose a financial event. Make every consumer safe to run twice on the same event.

## Technical deep dive

### Offset commit order defines the semantic

A consumer reads a record, processes it, and then saves its position. That saved position is the committed offset. Kafka stores the committed offset for each consumer group and partition. A consumer group is a set of consumers that share the work. The order of "process" and "commit" decides the semantic.

> [!ANALOGY] Think of it like
>
> A kitchen ticket rail works the same way. A cook who clears the ticket before cooking can lose the order if a pan drops. A cook who clears it only after serving can cook the same order twice if the shift changes. The analogy breaks here. A cook can see the dish on the pass. A consumer cannot see its own side effect after a crash.

| Semantic | Commit order | What a crash does | Typical use |
|---|---|---|---|
| At-most-once | Commit, then process | Records are lost if processing did not finish | Metrics where loss is acceptable |
| At-least-once | Process, then commit | Records processed but not committed are processed again | Most event consumers |
| Effectively once | At-least-once plus idempotent side effects | Duplicates are found and skipped | Ledgers, balances, notifications |
| Exactly once (Kafka EOS) | Read, process and write in one Kafka transaction | Only Kafka-side effects roll back | Kafka-to-Kafka stream processing |

Two details matter in interviews:

- Kafka consumer auto-commit (`enable.auto.commit=true`, default interval 5 seconds) saves positions that poll returned. It does not wait for processing to finish. A crash after an auto-commit and before processing gives at-most-once behavior. The configuration looks normal.
- By default, a consumer can see a record more than once after a rebalance or crash. The application must handle duplicates. The broker does not remove them for you.

An auto-commit can run ahead of the handler. This is the crash it causes:

```text
time  action                                  committed  side effect
t1    poll returns record 41                  -          -
t2    auto-commit timer fires (next offset)   42         -
t3    handler crashes while processing 41     42         not written
t4    restart, resume from committed offset   42         record 41 lost
```

> [!KEY] Key idea
>
> The commit position decides the failure. Commit first, and a crash can lose work. Commit last, and a crash can repeat it.

### At-most-once

The consumer commits first, then runs the handler. If the handler fails, or the process crashes before the handler finishes, the record is skipped. There are no duplicates, but events can be lost. Use it only when the business accepts losing some events, such as sampling metrics.

A consumer that commits the batch before it handles the records:

```java
props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
ConsumerRecords<String, String> records = consumer.poll(Duration.ofSeconds(1));
consumer.commitSync();
for (ConsumerRecord<String, String> record : records) {
    handle(record);
}
```

> [!KEY] Key idea
>
> Committing before the handler runs trades duplicates for loss. Use it only when losing an event is acceptable.

### At-least-once

The consumer runs the handler, writes the side effect, and then commits the offset. If the crash happens after the side effect but before the commit, the record is read again on restart. No event is lost while the handler and side effect are correct. But duplicates are normal.

This is the default contract of most event systems. The Debezium connector is also at-least-once. A connector is a plugin that moves data between a database and Kafka. On restart, it resumes from the last source position it recorded. So it can re-send events that were already published but whose offset was not yet flushed (saved to storage). Kafka Connect flushes source offsets periodically (`offset.flush.interval.ms`), so this window is real.

```mermaid
sequenceDiagram
  participant B as Broker
  participant C as Consumer
  participant D as Database
  B->>C: deliver record 41
  C->>D: write side effect for record 41
  B->>C: redeliver record 41 after restart
  C->>D: write side effect again
```

*A crash before the offset commit makes the broker send record 41 again.*

A consumer that handles the batch first, then commits:

```java
props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
ConsumerRecords<String, String> records = consumer.poll(Duration.ofSeconds(1));
for (ConsumerRecord<String, String> record : records) {
    sideEffect.apply(record.value());
}
consumer.commitSync();
```

> [!KEY] Key idea
>
> The side effect and the commit are two separate steps. So a crash between them creates a duplicate, not a loss.

### Effectively once

Effectively once is not a broker feature. It is a design. It uses at-least-once delivery plus a side effect that is safe to repeat. Two common techniques are:

1. **Idempotent writes by natural key.** An upsert inserts a row, or updates it if it already exists. Key it by a business identifier, such as `order_id`. Then a second write sets the same row to the same value. This works only when the write sets a value. It does not work for an increment, which adds to a number.
2. **Deduplication table.** Store each processed `event_id` in the same database transaction as the side effect. A unique key is a rule that stops two rows with the same value. A duplicate hits that key. The handler then skips the side effect.

The second technique is the one to know for an interview. The insert into `processed_events` and the business write must commit together. If they are in different systems, a crash between them causes a lost event or a duplicate.

> [!ANALOGY] Think of it like
>
> Think of a guest list at a club door. A name already ticked off gets no second entry. So a repeated arrival changes nothing. The analogy breaks here. The tick and the entry must happen in one step. A door that ticks first and lets people in later can still fail in the middle.

> [!INTERVIEW] In the interview
>
> Expect a question on how a consumer avoids applying a balance change twice. A strong answer names at-least-once delivery, a stable event id (an id that never changes for the same event), a deduplication row written in the same transaction as the balance change, and an offset commit after that transaction. It also says Kafka exactly-once does not cover the database write.

This records the event and the balance change in one PostgreSQL transaction. The update runs only when the insert reports one new row:

```sql
BEGIN;
INSERT INTO processed_events (consumer, event_id, processed_at)
VALUES ('billing', '6f1c2a9e-0b7d-4c1e-9a55-3d2f8e0b1a11', now())
ON CONFLICT DO NOTHING;
UPDATE accounts SET balance = balance - 50 WHERE id = 'acct-1';
COMMIT;
```

> [!KEY] Key idea
>
> Effectively once means at-least-once delivery plus a side effect that is safe to repeat. Usually that is a deduplication row in the same transaction.

### Kafka exactly-once (EOS) scope

Kafka's EOS (exactly-once semantics) features solve a narrower problem than most people assume.

- **Idempotent producer.** With `enable.idempotence=true` (the default in recent Kafka versions), the broker drops duplicate produce requests. These come from producer retries. It uses a producer ID and a sequence number for each partition. This covers only one producer session. A new producer after a restart gets a new producer ID. So the idempotent producer does not stop an application-level retry that creates a new record.
- **Transactions.** A producer with `transactional.id` can write to several partitions. It commits them all as one group, which is atomic (all or nothing). A consumer with `isolation.level=read_committed` skips aborted and unfinished transactional records. The consumer's own offsets can also be committed in the same transaction, using `sendOffsetsToTransaction`.
- **Kafka Streams.** Kafka Streams is a library for processing topics. `processing.guarantee=exactly_once_v2` wraps its consume, state store update and produce steps in transactions. It covers Kafka-to-Kafka processing only.

What EOS does not cover: writes to PostgreSQL, Redis, an HTTP API, an email provider or a push provider. Those side effects sit outside the Kafka transaction. An application that reads from Kafka and writes to PostgreSQL still needs a `processed_events` check or an idempotent upsert.

> [!WARNING] Watch out
>
> Turning on EOS does not make a PostgreSQL write exactly-once. The write commits in PostgreSQL, outside the Kafka transaction. So a redelivered record can still apply it twice, unless the consumer deduplicates.

A consume-transform-produce step that commits its output and its input offsets in one Kafka transaction:

```java
props.put(ProducerConfig.TRANSACTIONAL_ID_CONFIG, "orders-enricher-1");
producer.initTransactions();
producer.beginTransaction();
producer.send(new ProducerRecord<>("enriched-orders", orderId, enrichedJson));
producer.sendOffsetsToTransaction(offsetsToCommit, consumer.groupMetadata());
producer.commitTransaction();
```

> [!KEY] Key idea
>
> Kafka exactly-once covers Kafka-to-Kafka work. Any database, cache or API write needs its own deduplication.

The claim that a Debezium outbox gives "exactly-once" delivery fails this test. Debezium is a source connector. It reads the database WAL (the write-ahead log, where the database records each change) and writes to Kafka. Its delivery is at-least-once. A plain outbox setup has no Kafka transaction and no consumer-side deduplication. Those would be needed to make the end-to-end result exactly-once. A careful correction is: "The outbox writes the business row and the event row together, as one step. Delivery to Kafka is at-least-once. Consumers must remove duplicates by event id."

### Idempotent consumer with a processed_events table

The design has four rules:

1. Each event has a stable unique id. The writer creates it, for example the outbox `id` column, which holds a UUID (a long random ID).
2. The consumer inserts the id into `processed_events` with `INSERT ... ON CONFLICT DO NOTHING`. This means: insert the row, and do nothing if it already exists.
3. The side effect runs in the same transaction. If the insert affected zero rows, the event is a duplicate. Then the side effect is skipped.
4. The Kafka offset is committed only after the database transaction commits.

A crash at any point still gives the correct result:

- Crash before the database commit: the transaction rolls back. The `processed_events` row is gone. The event is processed again on the next delivery. Correct.
- Crash after the database commit but before the Kafka offset commit: the event is redelivered. The insert hits the conflict. The handler skips the side effect. Correct.

```mermaid
flowchart TD
  A["Event arrives"] --> B["Insert event id into processed_events"]
  B --> C{"Row inserted?"}
  C -->|"yes"| D["Apply side effect"]
  C -->|"no"| E["Skip side effect"]
  D --> F["Commit transaction"]
  E --> F
  F --> G["Commit Kafka offset"]
```

*The offset commit comes last, so a redelivery always reaches the duplicate check.*

Table design notes:

- Put the consumer name in the key. Two consumers in the same database must each process an event once. So the unique key is `(consumer, event_id)`, not `event_id` alone.
- Keep `processed_at` for debugging and for retention jobs. A retention job deletes old rows on a schedule.
- Keep rows at least as long as the longest possible redelivery window. That window includes the topic retention (how long Kafka keeps messages) and any replay plans.

The table and the cleanup job for a 30-day redelivery window:

```sql
CREATE TABLE processed_events (
    consumer     text        NOT NULL,
    event_id     uuid        NOT NULL,
    processed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (consumer, event_id)
);

DELETE FROM processed_events
WHERE processed_at < now() - interval '30 days';
```

> [!KEY] Key idea
>
> A unique key on (consumer, event id), written in the same transaction as the side effect, turns a duplicate into a no-op. A no-op means nothing changes.

### Retention of dedup state

The deduplication table grows with every event. Choose a retention rule that matches your replay plan:

| Replay source | Retention needed for deduplication rows |
|---|---|
| Kafka topic, normal consumer restarts | Hours to days |
| Topic replay from earliest offset | At least the topic retention |
| Manual DLQ replay months later | Deduplication rows for that consumer must still exist. Or the replay must use a new consumer name |

A Redis key with a TTL is a weaker version of the same idea. It is cheap. But when the TTL expires before a replay, a duplicate is processed again.

A deduplication key with a seven-day TTL, set twice, then checked:

```text
$ redis-cli SET dedup:billing:6f1c2a9e 1 NX EX 604800
OK
$ redis-cli SET dedup:billing:6f1c2a9e 1 NX EX 604800
(nil)
$ redis-cli TTL dedup:billing:6f1c2a9e
604798
```

> [!KEY] Key idea
>
> Deduplication rows must last longer than every redelivery or replay you can trigger. Otherwise a late duplicate is applied again.

### Redis SETNX dedup: where it breaks

A simple demo often uses Redis `SETNX` for deduplication. It is a useful interview example. The code is short, and its failure modes teach a lot.

- **Mark before process.** The code sets the key, then logs the message. If the process crashes after `SETNX` but before the side effect, the key already exists. The redelivered message then looks like a duplicate. The side effect never happens. That is at-most-once behavior, with extra steps.
- **No atomicity with the database.** Atomic means all or nothing. The Redis write and the PostgreSQL write are separate systems. There is no transaction across them.
- **No TTL.** Without expiry, the set of keys grows forever. With a TTL, a redelivery after the TTL expires is processed again.
- **Key from the body.** A SHA-256 hash of the message body makes two different events with the same payload look like duplicates. A stable event id is the correct key.
- **Race between consumers.** `SETNX` is atomic, so only one consumer wins the key. If the winner crashes after `SETNX`, the other consumers see the key as taken. They skip the event. The event is lost unless the winner removes its marker on failure. That needs its own failure handling.

> [!WARNING] Watch out
>
> Writing a marker before the side effect turns a crash into a silently skipped event. The marker then records an attempt, not a result.

A safer Redis variant is two-phase. Use it when Redis is the only store for the side effect. First, `SET key processing NX EX 300`. Then do the work. Then `SET key done XX EX 86400`. A crashed `processing` key expires, so the event can be retried. This still does not match a database transaction. So use it only when the side effect is idempotent or reversible. Reversible means it can be undone.

A worker that crashes mid-task, and the retry that the expiring processing key allows:

```text
t=0s     SET evt:e-991 processing NX EX 300    -> OK, worker A starts the side effect
t=40s    worker A crashes, key stays "processing"
t=300s   key expires
t=301s   SET evt:e-991 processing NX EX 300    -> OK, worker B retries the side effect
t=305s   SET evt:e-991 done XX EX 86400        -> OK, marked done
```

> [!KEY] Key idea
>
> Mark a record done only after the work finishes, or let the marker expire so a crash can retry.

### Retries: in-place, retry topics, DLQ

Three levels of retry handle different failure types.

| Mechanism | How it works | Good for | Cost |
|---|---|---|---|
| In-place retry with backoff (growing delays) | The handler retries the same record N times, with a delay between tries, before it gives up | Short temporary errors (a few seconds) | Blocks the whole partition while it waits |
| Retry topics | The failed record is sent again to `orders.retry-1m`, then to `orders.retry-10m`. Each consumer waits until the record is old enough | Errors that last minutes, such as a downstream API outage (an API this service calls) | Records leave the main topic, so order can change |
| Dead-letter queue (DLQ) | After the last retry, the record goes to `orders.dlq`, with error details | Poison pills (messages that always fail), bad schema, bugs that need a code fix | Needs an owner and a replay process |

```mermaid
flowchart LR
  A["Handler fails"] --> B["In-place retries with backoff"]
  B -->|"still failing"| C["Retry topic with delay"]
  C -->|"still failing"| D["Dead-letter queue"]
  D --> E["Alert, fix cause, replay"]
```

*Each step is a limited escalation. So no single bad record blocks the stream forever.*

Ordering impact: a record sent to a retry topic is processed after later records from the main topic. A key is the ID that groups related events. Say two events for the same order arrive as A, then B. If A goes to a retry topic, B is processed before A. For ledger-type data, do one of two things. Either block the key until A succeeds, or make the handler accept out-of-order updates, using a version or timestamp check.

Poison pills: a message that always fails, for example because its payload breaks a schema (the agreed data format). In-place retries on a poison pill stall the partition forever. The fix: a limit on retries, a route to the DLQ, and an alert when a record enters the DLQ.

> [!ANALOGY] Think of it like
>
> Think of a kitchen side tray. A dish the line cannot make goes aside. So the other orders keep moving, and someone checks the dish later. The analogy breaks here. A dish moved aside can be served after later orders. That is the ordering risk covered below.

Replay rules for the DLQ:

1. Fix the cause first. Replaying before the fix sends the record back to the DLQ. Worse, it can create a partial side effect.
2. Replay to the original topic. Keep the original key, so the order inside the partition is kept for that key.
3. Keep the original `event_id`. Then the idempotent consumer treats a replay of an already-applied event as a duplicate.
4. Record the replay: who ran it, when, and how many records. Keep the DLQ records until the replay is verified.

Replaying one DLQ record to the original topic, with its key and its event id header:

```java
void replay(ConsumerRecord<String, String> failed) {
    ProducerRecord<String, String> record =
        new ProducerRecord<>("orders", failed.key(), failed.value());
    record.headers().add(failed.headers().lastHeader("event_id"));
    producer.send(record);
}
```

> [!KEY] Key idea
>
> Replay with the original event id. Then the consumer's deduplication table recognizes an event it has already applied.

### Delivery semantics for the outbox path

The outbox pattern has two commit points. You must consider both:

1. The business row and the outbox row commit together, in one PostgreSQL transaction. This is the atomic part. It removes the dual-write problem (two separate writes that can disagree).
2. The relay (a polling publisher or Debezium) publishes outbox rows to Kafka. This step is at-least-once. A crash after the Kafka send, but before the outbox row is marked or deleted, sends the row again.

So the outbox makes sure an event is never lost after the business commit. This holds as long as the relay eventually runs. It does not guarantee that each event is published once. Consumers still deduplicate.

For Debezium, the relay position is the PostgreSQL logical replication LSN (a log position number), saved by Kafka Connect. On restart, the connector re-reads from the last saved LSN.

A Debezium PostgreSQL source connector that reads the outbox table's WAL through pgoutput:

```properties
name=outbox-connector
connector.class=io.debezium.connector.postgresql.PostgresConnector
plugin.name=pgoutput
slot.name=outbox_slot
publication.autocreate.mode=filtered
table.include.list=public.outbox
```

> [!KEY] Key idea
>
> The outbox makes the business write and the event write atomic (all or nothing). Delivery to Kafka stays at-least-once. So consumers still deduplicate.

## Architecture

The diagram shows the outbox path into Kafka. It also shows the consumer path with the deduplication table. Each arrow is a point where a retry or redelivery can happen.

```mermaid
flowchart LR
  A["Payments service transaction"] --> B["PostgreSQL orders and outbox"]
  B --> C["Debezium WAL reader"]
  C --> D["Kafka topic deposit events"]
  D --> E["Ledger consumer"]
  E --> F["processed_events insert"]
  E --> G["Ledger balance upsert"]
  F --> H["COMMIT transaction"]
  G --> H
  H --> I["Commit Kafka offset"]
```

- The business row and the outbox row commit together. This is the only atomic step in the path.
- Debezium is at-least-once. It can resend events after a restart, so the topic can contain duplicates.
- The consumer writes the deduplication row and the balance change in one database transaction.
- The Kafka offset is committed last. A crash before that point causes a redelivery. The deduplication row blocks it.
- Failures on any arrow are retried. Only the consumer's transaction protects the balance from those retries.

## Code walkthrough

### processed_events table

This DDL (SQL table definition) is for PostgreSQL 16 or later. It stores one row for each event a consumer has applied.

```sql
CREATE TABLE processed_events (
  consumer     text        NOT NULL,
  event_id     uuid        NOT NULL,
  event_type   text        NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT processed_events_pk PRIMARY KEY (consumer, event_id)
);

CREATE INDEX processed_events_processed_at_idx ON processed_events (processed_at);

CREATE TABLE ledger_settlements (
  order_id   uuid          PRIMARY KEY,
  amount     numeric(18,2) NOT NULL,
  settled_at timestamptz   NOT NULL DEFAULT now()
);
```

Key points:

- The primary key is `(consumer, event_id)`. A primary key is the unique ID of a row. The same event can be applied once per consumer. The demo table needs this when several consumers share the database.
- `numeric(18,2)` stores money exactly. Do not use `float` for amounts, because float can round numbers.
- The index on `processed_at` makes the retention delete job faster. That job removes rows older than the agreed window.
- The business table `ledger_settlements` uses a natural key (`order_id`). So a repeated write is an upsert to the same value.

### Consumer handler in TypeScript

This handler uses `pg`, the PostgreSQL client for Node.js. It applies one event at most once per consumer. It is safe to call again for the same event. It assumes the caller commits the Kafka offset only after the handler returns.

```ts
import { Pool, PoolClient } from "pg";

export type DepositSettled = {
  id: string;
  type: "deposit.settled";
  payload: { orderId: string; amount: string };
};

const CONSUMER = "ledger-settlement";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
});

export async function applyEvent(event: DepositSettled): Promise<"applied" | "duplicate"> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const dedup = await client.query(
      `INSERT INTO processed_events (consumer, event_id, event_type)
       VALUES ($1, $2, $3)
       ON CONFLICT (consumer, event_id) DO NOTHING`,
      [CONSUMER, event.id, event.type],
    );

    if (dedup.rowCount === 0) {
      await client.query("COMMIT");
      return "duplicate";
    }

    await settle(client, event.payload);

    await client.query("COMMIT");
    return "applied";
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function settle(client: PoolClient, p: { orderId: string; amount: string }): Promise<void> {
  await client.query(
    `INSERT INTO ledger_settlements (order_id, amount)
     VALUES ($1, $2)
     ON CONFLICT (order_id) DO UPDATE SET amount = EXCLUDED.amount`,
    [p.orderId, p.amount],
  );
}
```

Key lines explained:

- `pool.connect()` takes one connection for the whole transaction. A connection is one link to the database. If each statement used the pool, statements could run on different connections. Then `BEGIN` and `COMMIT` would not wrap the same work.
- `ON CONFLICT (consumer, event_id) DO NOTHING` makes the insert idempotent (safe to repeat). `rowCount` is 1 for a new event and 0 for a duplicate. This is the decision point. It happens inside the transaction.
- On a duplicate, the handler commits the empty transaction and returns. Committing keeps the code simple. The transaction holds no changes.
- `settle` is an upsert on the natural key. If `settle` fails, the `processed_events` insert rolls back too. So the event is not marked as processed.
- `amount` is passed as a string. The `pg` driver sends it as text. PostgreSQL converts it to `numeric`. This avoids float rounding in the TypeScript layer.
- The `catch` rolls back and throws the error again. The consumer loop then decides whether to retry, send to the DLQ, or stop. The handler does not hide errors.

### Consumer loop with manual offset commit

This sketch uses `kafkajs`, a Node.js Kafka client. The important part is the order. The handler runs first. The offset commit runs second.

```ts
import { Kafka } from "kafkajs";
import { applyEvent, DepositSettled } from "./handler";

const kafka = new Kafka({ clientId: "ledger", brokers: [process.env.KAFKA_BROKER ?? "localhost:9092"] });
const consumer = kafka.consumer({ groupId: "ledger-settlement", readUncommitted: false });

await consumer.connect();
await consumer.subscribe({ topic: "deposit-events", fromBeginning: false });

await consumer.run({
  autoCommit: false,
  eachMessage: async ({ topic, partition, message }) => {
    const event = JSON.parse(message.value!.toString()) as DepositSettled;
    await applyEvent(event);
    await consumer.commitOffsets([
      { topic, partition, offset: (BigInt(message.offset) + 1n).toString() },
    ]);
  },
});
```

Key lines explained:

- `autoCommit: false` turns off automatic offset commits. Without it, the consumer can commit before the handler finishes. That gives at-most-once behavior.
- The committed offset is the next offset to read (`offset + 1`). Committing the current offset would re-read the last record after every restart.
- If `applyEvent` throws, `eachMessage` throws too. The offset is not committed. kafkajs retries the message based on its retry settings. For a poison pill, add a limited retry counter and a DLQ publish in the `catch` path. That code is not in this sketch.
- `JSON.parse` is not validated here. A production consumer checks the schema before it calls the handler. It sends invalid payloads to the DLQ.

## Practical implementation

Build the deduplication path against a local PostgreSQL. Then prove that a duplicate event does not change the balance.

1. Start PostgreSQL 16 locally (Docker is fine) and create a database named `ledger_demo`.
2. Run the `processed_events` and `ledger_settlements` DDL from the code walkthrough.
3. Create the handler module with `applyEvent` and `settle` as shown. Set `DATABASE_URL` to the local database.
4. Write a small script that calls `applyEvent` twice with the same event object, then once with a new `id` and the same `orderId` but a different amount.
5. Run `SELECT * FROM ledger_settlements;` after each call. Expected result: after the first call, one row with the first amount. After the duplicate call, no change. After the new event, the amount is updated to the new value.
6. Run `SELECT consumer, count(*) FROM processed_events GROUP BY consumer;` Expected result: one row for `ledger-settlement` with count 2, one per distinct event id.
7. Inject a failure: throw an error inside `settle` for one call. Run `SELECT count(*) FROM processed_events;` before and after. Expected result: no new row. The rollback removed the deduplication insert too.

Evidence to submit: the output of steps 5, 6 and 7. Also a two-sentence explanation of why step 7 leaves no deduplication row.

## Common mistakes

- **Committing offsets before processing (auto-commit on).** Assuming the consumer is at-least-once because it "reads reliably". Auto-commit can commit before the handler finishes. So a crash loses records. Set `autoCommit: false`, and commit after the handler returns.
- **Deduplication in a different system from the side effect.** Checking Redis, then writing PostgreSQL in a separate step. A crash between the two causes loss or duplicates. Put the deduplication row and the business write in one database transaction.
- **Using a hash of the payload as the event id.** Two different events with the same body look like duplicates. Use the producer's stable event id, such as the outbox `id`.
- **Redis deduplication with no TTL, or a TTL shorter than the replay window.** The key set grows without limit. Or a replay after expiry is processed twice. Size the TTL or retention to the longest replay you need. Prefer the database table when the side effect is a database write.
- **Calling "exactly-once" for the outbox or Debezium path.** Claiming end-to-end exactly-once because the outbox is transactional. The outbox makes the business write and event write atomic. Delivery to Kafka is at-least-once. Say so, and name the consumer deduplication.
- **Retrying a poison pill forever in place.** An endless in-place retry blocks the partition for every key. Limit the retries, and send the record to a DLQ with an alert.
- **Replaying a DLQ before fixing the cause, or replaying with a new event id.** The record fails again. Or a duplicate is applied, because the new id skips the deduplication table. Fix the cause. Replay with the original event id. Keep the DLQ records until the replay is verified.
- **Ignoring ordering after retry topics.** Moving a failed event to a retry topic, and assuming the order for each key still holds. Later events for the same key may be applied first. Block the key, or make the handler accept out-of-order updates.

## What you can skip

- **Kafka transaction internals beyond the high-level idea.** You need to know what `read_committed` and `sendOffsetsToTransaction` do, and where their scope ends. You do not need coordinator state machines or transaction log details for this lesson.
- **Kafka Streams state store internals.** Know that `exactly_once_v2` covers Kafka-to-Kafka processing. You do not need the RocksDB layout or changelog topic details here.
- **Full Debezium connector configuration.** Know the outbox pattern, publication, slot and offset flush. Snapshot modes and connector tuning are in the Debezium docs.
- **Redis cluster failover mechanics.** Covered in the Redis resilience lesson. For this lesson, only the `SETNX` behavior and the TTL matter.
- **Language-specific Kafka client APIs beyond the sketch.** One working consumer loop is enough. Admin APIs and client tuning can wait.

## References

Official documentation:

- [Apache Kafka documentation: delivery semantics and transactions](https://kafka.apache.org/documentation/#semantics)
- [Apache Kafka documentation: consumer and producer configs](https://kafka.apache.org/documentation/#configuration)
- [Debezium documentation](https://debezium.io/documentation/)
- [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [PostgreSQL INSERT ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html)
- [Redis SET command (NX, EX options)](https://redis.io/docs/latest/commands/set/)
