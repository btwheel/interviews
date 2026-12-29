> [!SUMMARY] In 60 seconds
>
> - Saving a database row and then sending a Kafka event in two steps has two failure cases. Changing the order of the steps does not fix them.
> - The outbox saves the business row and an event row in one transaction. Both save together, or neither does.
> - A relay sends the outbox rows to Kafka later. Debezium reads the WAL, and a polling publisher queries the table.
> - Delivery is at-least-once. Every consumer must skip duplicates, using the idempotency key.
> - A replication slot that nobody watches keeps WAL growing. The disk can fill up.
> - Run only one relay. Choose the snapshot start position on purpose.

## Overview

A service changes its database and also sends an event to Kafka. Kafka is a message system that stores events for other services. That is two writes to two systems. The two writes cannot save together. One can work while the other fails. Then the data no longer matches. The transactional outbox pattern removes the second write from the request. The business row and an event row go into the same database transaction. A separate relay reads the event rows and sends them to Kafka.

This lesson covers two relays. The first is the polling publisher, as in a Spring Boot service. The second is log tailing with Debezium. Then it covers the guarantees. They are weaker than many write-ups claim. It also covers operational risks: replication slot lag, snapshots and schema changes.

By the end you can:
- Explain the dual-write failure cases
- Configure Debezium with pgoutput, a publication and the EventRouter SMT
- Explain what happens on connector restart and why consumers must dedup
- Explain replication slot risks (WAL retention)

## Engineering context

Take order creation in a trading app. The service saves an `orders` row. Then it publishes `order.created`. After that, the risk engine reserves buying power. A notification goes out. The warehouse records the trade.

A simple write sequence fails in two ways. The order is saved, but its event is lost. Then risk never reserves funds, and the warehouse misses the trade. Or the event is sent, and then the transaction rolls back. A notification goes out for an order that does not exist. The outbox saves the order and its event together. Sending becomes a separate process that retries. That gives at-least-once delivery. So consumers must handle duplicates.

## Technical deep dive

### The dual-write failure cases

Assume a service method that inserts an order and calls `kafkaTemplate.send` for the event.

| Case | DB result | Kafka result | What consumers see | Gap |
|---|---|---|---|---|
| DB commits, send fails or process crashes before send | order committed | no event | order exists, no event | silent loss |
| Send succeeds, then commit fails or transaction rolls back | nothing | event stored | event for an order that does not exist | phantom event |
| Send stored, ack lost (timeout), app retries | order committed | event stored twice | duplicate | needs dedup |
| Retry after a crash, send already happened | order committed | event may exist | duplicate or missing | depends on retry logic |

> [!ANALOGY] Think of it like
>
> Think of a shop. It writes a sale in its ledger, then calls the warehouse. If the call fails after the ledger is saved, the warehouse never hears of the sale. The analogy breaks here. The shop can call again from the same ledger page. A crashed process forgets what it meant to send.

```mermaid
flowchart TD
  A["Save order in transaction"] --> B["Send event to Kafka"]
  B --> C{"Commit succeeds?"}
  C -->|"no"| D["Event exists without order"]
  C -->|"yes"| E["Order and event both exist"]
```

*Sending before the commit can leave an event with no order behind it.*

The first two rows show two bad end states. The last two rows show how retries add duplicates to them.

> [!KEY] Key idea
>
> Two systems that cannot save together can end in two bad states. Retries add duplicates on top of those states.

### Why `@Transactional` plus `kafkaTemplate.send` is not atomic

Spring's `@Transactional` commits the database transaction when the method returns. `kafkaTemplate.send` is a network call to the Kafka brokers. It finishes on its own, with its own acknowledgement. No one coordinates the two commits. PostgreSQL and the Kafka producer do not join a shared two-phase commit. A two-phase commit is a protocol where two systems agree to commit together. Kafka transactions only make Kafka writes and consumer offsets atomic with each other. They do not include a database.

Two orders are possible, and both fail:

- Send inside the transaction: the send is acknowledged, then the commit fails. The event exists without its order.
- Send after the commit: the commit succeeds, then the process dies before the send. The order exists without its event.

> [!WARNING] Watch out
>
> If nobody checks the send result, a failure goes unseen. The caller never hears about it. The request says success, but the event is gone.

Two transaction managers commit one after the other. That is not atomic. An async `send` whose future is never checked loses its failure.

> [!KEY] Key idea
>
> A database transaction does not cover Kafka. Commit the event row with the business row, and let a relay publish it later.

### The outbox table

A typical outbox schema looks like this:

```sql
CREATE TABLE "application".outbox
(
    id              uuid        DEFAULT gen_random_uuid() constraint outbox_pk primary key,
    aggregate_id    varchar(50) NOT NULL,
    aggregate_type  varchar(50) NOT NULL,
    idempotency_key varchar(50) NOT NULL,
    payload         jsonb       NOT NULL,
    timestamp       bigint      NOT NULL
);
```

| Column | Role | Notes |
|---|---|---|
| `id` | event id | `gen_random_uuid()` is built into PostgreSQL 13 and later. The EventRouter uses it as the event id. |
| `aggregate_id` | Kafka key | Use the business id of the aggregate, for example the order id. An aggregate is one business object. All events of one aggregate then share a partition, so they keep their order. A partition is one ordered lane inside a Kafka topic. Some examples use a random UUID, which breaks that. |
| `aggregate_type` | routing | The EventRouter turns it into the topic name in this setup (`order.created`). It mixes aggregate and event type. A real design may use separate columns. |
| `idempotency_key` | consumer dedup | A stable id for this event, so a consumer can spot a repeat. Derive it from the aggregate and event type, for example `order-created:<order id>`. A random value per call defeats dedup on retry. |
| `payload` | event body | `jsonb` is a PostgreSQL format that stores JSON in a cleaned-up form. Its key order and whitespace are normalized. Do not compare payloads byte for byte to dedup. Use `idempotency_key`. |
| `timestamp` | epoch milliseconds | `bigint` is a large integer type. It stores compactly and sorts simply. Epoch milliseconds count milliseconds since 1 January 1970. Debezium copies it into a header. |

`varchar(50)` fits a UUID (36 characters) and short ids.

> [!KEY] Key idea
>
> Each outbox row holds a stable event id and a key. The relay uses them, so the event can be traced and deduplicated.

### Relay style 1: polling publisher

The Spring Boot PoC runs a scheduled job:

- `@Scheduled(fixedDelay = 10000)` runs the publisher. `fixedDelay` waits for the previous run to finish before it counts the delay. With `fixedRate`, a slow run is followed by the next one at once. Runs can then overlap if the scheduler has more than one thread.
- The job reads all outbox rows with `findAll()`. It sends each payload asynchronously. Then it collects the ids of the sends that worked, and deletes those ids in one batch.
- The `exceptionally` handler ignores a send failure. The row stays in the table, so the next run retries it. That is at-least-once.
- If the app crashes, or the batch delete fails, after a successful send, the next run sends the event again. That is the duplicate window.

The PoC has problems to know about:

- `findAll()` has no limit. Two instances also publish the same rows, because nothing locks them.
- `send(topic, payload)` has no key. So events of one order can land on different partitions.
- The value serializer is `JsonSerializer`, but the value is a `String`. A serializer turns a value into bytes. This sends a quoted, escaped JSON string. Raw JSON needs `StringSerializer`.

> [!ANALOGY] Think of it like
>
> Think of two clerks taking files from one shared tray. If each clerk takes a different stack and marks it as taken, no file is handled twice. The analogy breaks here. A database row lock lasts as long as the transaction. A slow Kafka round trip, meaning one send and its reply, holds the lock much longer than a clerk holds a file.

For several pollers, claim rows with a lock inside a transaction:

```sql
SELECT id, aggregate_id, aggregate_type, idempotency_key, payload, timestamp
FROM "application".outbox
ORDER BY timestamp, id
LIMIT 100
FOR UPDATE SKIP LOCKED;
```

`SKIP LOCKED` lets each poller take a different batch without waiting. The lock lasts until the transaction ends. So publish, then delete, then commit, all in that transaction. That keeps the batch exclusive. But a slow Kafka round trip holds a transaction and a row lock open. Ordering per aggregate still needs care. Two pollers can publish two events of the same order in either order. Keep one poller per key range, or send each aggregate's events one at a time.

> [!KEY] Key idea
>
> A polling relay is at-least-once. Rows are deleted only after a successful send, so a crash repeats the batch.

### Relay style 2: log tailing with Debezium

Debezium reads the write-ahead log (WAL) instead of querying the table. The WAL is PostgreSQL's ordered log of every change. PostgreSQL needs `wal_level = logical`. A local stack can set it on the container. On Amazon RDS, you set the `rds.logical_replication` parameter. The instance may need a reboot.

`pgoutput` is the decoding plugin. A decoding plugin turns raw WAL into readable changes. It ships with PostgreSQL 10 and later. The connector creates a replication slot. A replication slot records how far the connector has read. PostgreSQL keeps all WAL after that position. The connector user needs the replication privilege. On RDS, that is the `rds_replication` role.

The connector reads inserts into `application.outbox`. A single message transform (SMT) changes each record as it passes through Kafka Connect. The EventRouter SMT turns each record into an event:

```mermaid
flowchart LR
  A["Order service transaction"] --> B[orders and outbox rows]
  B --> C[WAL with pgoutput]
  C --> D[Debezium connector]
  D --> E[EventRouter SMT]
  E --> F["Topic order.created"]
  F --> G[Consumer dedup by idempotency-key]
```

Debezium and the EventRouter map the outbox columns this way:

The EventRouter maps `id` to the event id. It maps `aggregate_id` to the Kafka key, so one aggregate stays in one partition. It maps `payload` to the value. It uses `aggregate_type` for the topic, through `${routedByValue}`. `idempotency_key` and `timestamp` become the headers `idempotency-key` and `timestamp`.

> [!KEY] Key idea
>
> The connector reads the WAL. So an event exists only after its transaction commits. The EventRouter turns each row into one event.

### Guarantees: at-least-once, not exactly-once

The connector restarts from its last committed offset. An offset is the position number of a record in a partition. Records produced after that offset, but before the crash, are produced again. So duplicates follow every restart, rebalance or failover. A rebalance is when Kafka moves work between consumers. The Kafka idempotent producer removes duplicates from producer retries only. It does not remove replays from the source. Kafka Connect's exactly-once source mode (KIP-618) depends on connector support and configuration. Unless you have verified that, assume at-least-once.

```mermaid
sequenceDiagram
  participant R as Relay
  participant K as Kafka
  participant C as Consumer
  R->>K: publish event e-1
  R->>R: crash before the row is deleted
  R->>K: publish event e-1 again
  K->>C: deliver e-1 twice
  C->>C: dedup on idempotency key
```

*A relay crash after a successful send publishes the event again.*

> [!INTERVIEW] In the interview
>
> Expect this question: how do you publish an event when a row changes? A strong answer names the outbox, the single transaction, an at-least-once relay and consumer dedup. Dedup means removing repeats. It also says that a Kafka transaction does not include the database.

Consequences:

- Every consumer must dedup. The outbox guarantees no loss after commit. It does not guarantee one copy.
- Dedup must save together with the consumer's side effect. A side effect is the action the consumer takes, such as a database write. A Redis `SETNX` followed by a database write can lose the second step. An insert of the `idempotency_key` in the same database transaction cannot.
- Order holds per aggregate. The key is `aggregate_id`, and the WAL keeps commit order per table. Order is not kept across aggregates.

> [!KEY] Key idea
>
> Delivery is at-least-once. The outbox guarantees no loss after commit. A consumer must still deduplicate.

### Replication slot risk and WAL retention

The slot is the most dangerous part of log tailing. If the connector stops, is misconfigured, or cannot reach Kafka, the slot does not move forward. PostgreSQL keeps all WAL since the slot's `confirmed_flush_lsn`. That is the last WAL position the connector confirmed. The disk fills up, and the primary database can stop. Check the lag with:

```sql
SELECT slot_name,
       active,
       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn)) AS retained_wal
FROM pg_replication_slots;
```

> [!ANALOGY] Think of it like
>
> Think of a bookmark in a long book. The bookmark records how far you have read. The book keeps every page after it until the mark moves. The analogy breaks here. A bookmark costs nothing to keep. The WAL behind a stalled slot takes disk space on the primary.

> [!WARNING] Watch out
>
> An inactive slot does not stop the application. The service keeps writing. The WAL the slot still needs grows until the disk is full.

Mitigations:

- Alert on retained WAL, and on `active = false`.
- `max_slot_wal_keep_size` (PostgreSQL 13 and later) caps retained WAL. Past the cap, the slot is invalidated, and the connector must re-snapshot. A re-snapshot reads the whole table again. So the cap trades disk safety for a re-snapshot.
- On a quiet outbox, other tables still write WAL. The insert-only publication never sends that WAL to the connector, so the slot does not move. `heartbeat.interval.ms` fixes that. It makes the connector send regular heartbeats.

> [!KEY] Key idea
>
> Alert on slot lag and inactive slots. A dead connector fills the disk long before anyone reads a log.

### Outbox cleanup

The WAL already holds the insert. So deleting an outbox row does not affect delivery. The insert-only publication does not decode deletes either. Rows still build up. So delete in batches older than a retention window. Or partition the table by time and drop old partitions. A partition is a smaller piece of a table for one time range. Single large deletes cause bloat and lock contention. Bloat is unused space that is not reclaimed. Lock contention means queries wait for each other.

> [!KEY] Key idea
>
> Deleting outbox rows keeps the table small. It does not shrink the WAL that the slot still holds.

### Snapshots

With `snapshot.mode` at its default (`initial`), the first start takes a snapshot of existing rows before it streams changes. A snapshot is a full read of the current rows. Old outbox rows can then be published again. Choose the start position on purpose. Use a schema-only mode such as `no_data`. A schema-only mode reads only the table structure, not the rows. Or send all old rows first. Check how the Debezium version in use behaves.

> [!KEY] Key idea
>
> The snapshot start position decides which old rows get published again. Set it on purpose.

### Schema evolution of the payload

The payload is a contract with consumers. Add optional fields only. Include a `version` field. Never rename or remove a field in place. A breaking change gets a new `aggregate_type`. Renaming outbox columns breaks the EventRouter config.

> [!KEY] Key idea
>
> Treat the payload as a contract. Add fields, never rename or remove them, and version breaking changes.

### Heartbeats, tombstones and converters

- `tombstones.on.delete=false` stops a null value (tombstone) from being written on delete. A tombstone is a record with an empty value. It marks a key as deleted. No deletes arrive today. But if the publication is widened, a tombstone on a compacted topic deletes the key. A compacted topic keeps only the latest value for each key.
- `StringConverter` with schemas disabled writes the raw text of `payload`. A converter changes data between Kafka and its format. A JSON converter would add a schema envelope that consumers do not expect. A schema envelope is extra wrapper fields that describe the data's structure.

> [!KEY] Key idea
>
> Tombstones and converters change what a consumer receives. Set them on purpose, and check the output topic.

## Architecture

Two relays read the same outbox table. The polling publisher queries rows. The log-tailing relay decodes the WAL. Both give at-least-once delivery.

```mermaid
flowchart LR
  S[Order service] --> T[Transaction writes orders and outbox]
  T --> P[PostgreSQL]
  P --> Q[Polling publisher]
  P --> W[WAL with pgoutput]
  W --> D[Debezium connector]
  D --> E[EventRouter SMT]
  Q --> K[Kafka]
  E --> K
  K --> C[Consumer with idempotency dedup]
```

- The service never calls Kafka in the request path. It writes two rows in one transaction.
- Run one relay, not both. Running the poller and Debezium together publishes each event twice.
- Every consumer dedups on `idempotency-key`, whichever relay is used.

## Code walkthrough

### Schema and publication

Create the insert-only publication after the table exists:

```sql
CREATE PUBLICATION dbz_publication FOR TABLE "application".outbox WITH (publish = 'insert');
```

Explanation:

- `FOR TABLE "application".outbox` limits the publication to one table. A publication is the list of changes that PostgreSQL sends to subscribers.
- `publish = 'insert'` decodes inserts only. So cleanup deletes never reach the connector.
- Create the publication before the connector starts. If it is missing, Debezium's default `publication.autocreate.mode` can create one for all tables. That is the opposite of what this setup wants. `publication.name` makes the connector use this one.

### Transaction that writes an order and its event

A test transaction (`insert_order_outbox.sql`). It is the same write the service does:

```sql
BEGIN;

INSERT INTO  "application".orders (user_id, quantity, price, created_at)
VALUES ('example1', 1.00, 14.00, '2025-01-01 12:00:00+00');

INSERT INTO "application".outbox (id, aggregate_id, aggregate_type, idempotency_key, payload, timestamp)
VALUES ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'order.created', '33333333-3333-4333-8333-333333333333', '{"user_id": "example1", "quantity": 1.00, "price": 14.00}', 1735689600000);

COMMIT;
```

Explanation: both inserts commit, or neither does. The `aggregate_type` value `order.created` becomes the topic name. So the topic must exist, or auto-creation must be allowed. Auto-creation means Kafka creates a missing topic on first use. The `aggregate_id` here is a random UUID, not `orders.id`. In production, use the order id. Then all events of one order share a key.

### Connector configuration

Save this as `create_connector.json`. Register it with `POST http://localhost:8083/connectors`:

```json
{
  "name": "application-db-connector",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.dbname": "application_db",
    "database.hostname": "postgres",
    "database.user": "user",
    "database.password": "password",
    "database.port": "5432",
    "database.server.name": "postgres",
    "table.include.list": "application.outbox",
    "tasks.max": "1",
    "topic.prefix": "outbox",
    "plugin.name": "pgoutput",
    "publication.name":"dbz_publication",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregate_id",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.route.by.field": "aggregate_type",
    "transforms.outbox.route.topic.replacement": "${routedByValue}",
    "transforms.outbox.table.fields.additional.placement": "idempotency_key:header:idempotency-key,timestamp:header:timestamp",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "key.converter.schemas.enable": "false",
    "value.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter.schemas.enable": "false"
  }
}
```

Every property:

| Property | Value here | What it does |
|---|---|---|
| `name` | `application-db-connector` | Connector name in the Kafka Connect REST API. Used in URLs and in the slot name default. |
| `connector.class` | `PostgresConnector` | Selects the Debezium PostgreSQL source connector. |
| `database.hostname`, `database.port` | `postgres`, `5432` | Host and port. `postgres` is the Docker service name on the compose network. |
| `database.dbname` | `application_db` | Database to read. The SQL here uses the schema `application`. Check that the database name matches your compose file. |
| `database.user`, `database.password` | `user`, `password` | Local test login. Do not use the `postgres` superuser in production. Use a separate role with the replication privilege and `SELECT` on the outbox. Get the password from a secret store. |
| `database.server.name` | `postgres` | An old name from Debezium 1.x. Debezium 2.x uses `topic.prefix` instead. You can remove it. |
| `table.include.list` | `application.outbox` | Captures only the outbox table. Other tables are not read. |
| `tasks.max` | `1` | A task is one unit of work that Connect runs. The PostgreSQL connector runs one task. One slot is read by one task. |
| `topic.prefix` | `outbox` | Prefix for connector topics and metric names. Event topics come from the router, not from this prefix. |
| `plugin.name` | `pgoutput` | Decoding plugin built into PostgreSQL. It turns WAL into change events. |
| `publication.name` | `dbz_publication` | Uses the existing insert-only publication. |
| `transforms` | `outbox` | Declares one transform named `outbox`. |
| `transforms.outbox.type` | `EventRouter` | The outbox event router SMT. It turns an outbox row into an event. |
| `...table.field.event.id`, `...event.key`, `...event.payload` | `id`, `aggregate_id`, `payload` | Columns used as the event id, the Kafka key (keeps one aggregate in order inside a partition) and the record value. |
| `...route.by.field` | `aggregate_type` | Column that selects the destination topic. |
| `...route.topic.replacement` | `${routedByValue}` | Topic name is the value of the routing column, for example `order.created`. |
| `...table.fields.additional.placement` | `idempotency_key:header:idempotency-key,timestamp:header:timestamp` | Copies two columns into Kafka headers. A header is extra metadata on a Kafka record. The format is `column:header:headerName`. |
| `key.converter`, `value.converter` (and `.schemas.enable`) | `StringConverter`, `false` | Key and value are written as text, with no schema envelope. The value is the raw JSON of `payload`. |

A production MSK Connect config may add `tombstones.on.delete=false`. MSK Connect is AWS's managed Kafka Connect service. It can move the converter settings to the worker. Check the topic and header output in each environment.

The configs above do not set these three settings. Decide them on purpose: `slot.name` (default `debezium`, which must be unique per database), `snapshot.mode` (default `initial`), and `heartbeat.interval.ms` (moves the slot on quiet databases).

### Service function: order and outbox in one transaction

A TypeScript function with `pg`. It creates the order and its event in one transaction. It derives the event's idempotency key from the order id:

```ts
import { Pool } from 'pg';

export interface NewOrder {
  userId: string;
  quantity: number;
  price: number;
}

export async function createOrder(pool: Pool, input: NewOrder): Promise<{ orderId: string }> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO "application".orders (user_id, quantity, price, created_at)
       VALUES ($1, $2, $3, now())
       RETURNING id`,
      [input.userId, input.quantity, input.price],
    );
    const orderId = rows[0].id;

    const payload = {
      order_id: orderId,
      user_id: input.userId,
      quantity: input.quantity,
      price: input.price,
    };

    await client.query(
      `INSERT INTO "application".outbox
         (aggregate_id, aggregate_type, idempotency_key, payload, timestamp)
       VALUES ($1, $2, $3, $4::jsonb, $5)`,
      [orderId, 'order.created', `order-created:${orderId}`, JSON.stringify(payload), Date.now()],
    );

    await client.query('COMMIT');
    return { orderId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

Explanation:

- `BEGIN` and `COMMIT` run on one client. A query on the pool outside the client would run on another connection. That query would escape the transaction.
- `orders.id` is `bigserial`, an auto-counting big integer column. `pg` returns it as a string. The outbox `aggregate_id` is `varchar`, so the string goes in as it is. This makes the key the same text the consumer sees.
- The outbox `id` is left out. So the column default `gen_random_uuid()` fills it.
- `idempotency_key` comes from the aggregate and event type. It is not made new per call. A retry of the same order gives the same key.
- The `ROLLBACK` runs in the `catch`. If the event insert fails, the order is not committed either.

### Consumer with dedup

A TypeScript consumer with `kafkajs`. kafkajs is a Node.js Kafka client library. The consumer reads the `idempotency-key` header. It applies each event at most once, in the same transaction as its own write:

```ts
import { Kafka, EachMessagePayload } from 'kafkajs';
import { Pool } from 'pg';

const kafka = new Kafka({ clientId: 'order-projector', brokers: ['localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'order-projector' });

export async function start(pool: Pool): Promise<void> {
  await consumer.connect();
  await consumer.subscribe({ topics: ['order.created'] });

  await consumer.run({
    eachMessage: async ({ message }: EachMessagePayload) => {
      const header = message.headers?.['idempotency-key'];
      if (!header) {
        throw new Error(`missing idempotency-key at offset ${message.offset}`);
      }
      const idempotencyKey = header.toString('utf8');
      const event = JSON.parse(message.value!.toString('utf8')) as {
        order_id: string;
        user_id: string;
        quantity: number;
        price: number;
      };

      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        const { rowCount } = await client.query(
          `INSERT INTO processed_events (idempotency_key) VALUES ($1) ON CONFLICT DO NOTHING`,
          [idempotencyKey],
        );

        if (rowCount === 1) {
          await client.query(
            `INSERT INTO order_projection (order_id, user_id, quantity, price)
             VALUES ($1, $2, $3, $4)`,
            [event.order_id, event.user_id, event.quantity, event.price],
          );
        }

        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
  });
}
```

Explanation:

- `processed_events` has `idempotency_key` as its primary key. A primary key is a column that must be unique. `ON CONFLICT DO NOTHING` returns `rowCount` 0 for a duplicate. So the projection write is skipped.
- The dedup insert and the projection write commit together. A projection is a read table built from events. A crash in the middle leaves neither write. The message is then processed in full when it comes back.
- A missing header throws an error. So the consumer retries that message forever. Production code should send it to a dead-letter topic. A dead-letter topic holds failed messages, so they can be checked later.
- `kafkajs` commits the offset after `eachMessage` returns. A crash before that redelivers the message. The dedup table makes that safe.

## Practical implementation

1. Write a `docker-compose.yml` with PostgreSQL (`wal_level=logical`), Kafka, Kafka Connect with Debezium and Kafka UI. Start it with `docker-compose up`. Kafka UI is on port 8081, and the Connect REST API is on 8083.
2. Create the `application` schema, the `orders` and `outbox` tables and an insert-only publication `dbz_publication` on the outbox. Then run `SELECT * FROM pg_publication_tables;`. Expected: one row, `application.outbox`.
3. `POST` `create_connector.json` to `http://localhost:8083/connectors`. Then read `/connectors/application-db-connector/status`. Expected: `RUNNING`.
4. Run `insert_order_outbox.sql`. Expected: the `orders` and `outbox` rows commit together.
5. Open Kafka UI, topic `order.created`. Expected: one record, key `22222222-2222-4222-8222-222222222222`, a JSON text value, and the headers `idempotency-key` and `timestamp`.
6. Run the slot query. Expected: one active slot with small retained WAL.
7. Delete the connector, insert two more outbox rows, and re-create it from the same JSON. Expected: the two rows appear once. Duplicates appear only after you kill the connector mid-batch. Record what you see.
8. Run the consumer function against the topic twice on the same message. Expected: one row in `order_projection`.

Evidence to paste: the Kafka UI record (key, value and headers), the status JSON, the slot query result, and the `processed_events` row count after a replayed message.

Lab: `lab-cdc`.

## Common mistakes

- **Dual write in the request path.** `kafkaTemplate.send` after `save` loses events or publishes phantom ones. Write the event row in the same transaction, and let a relay publish it.
- **Trusting `@Transactional` to cover Kafka.** It covers the database only. Commit the event row with the business row, and publish later.
- **Random `aggregate_id` or missing key.** Events of one aggregate spread across partitions. Use the business id, so the EventRouter sets it as the key.
- **Several pollers without a lock.** Every instance publishes the same rows. Use `FOR UPDATE SKIP LOCKED` or a single leader.
- **Unmonitored replication slot.** A dead connector fills the WAL. Alert on slot lag and inactive slots, and consider `max_slot_wal_keep_size`.
- **Deleting rows to shrink WAL, or the default snapshot.** Deletes do not shrink retained WAL. The default snapshot republishes old rows. Delete in batches for table size, and choose the start position on purpose.

## What you can skip

- **Debezium internals source code.** Configuration, guarantees and failure behaviour are what an interview tests. The connector's code paths are not needed.
- **Other DB connectors.** The job and this lesson use PostgreSQL. MySQL and SQL Server connector options differ, and their details do not transfer to this role.

## References

- [Debezium documentation](https://debezium.io/documentation/)
- [PostgreSQL logical decoding](https://www.postgresql.org/docs/current/logicaldecoding.html)
- [Amazon MSK Connect developer guide](https://docs.aws.amazon.com/msk/latest/developerguide/msk-connect.html)
