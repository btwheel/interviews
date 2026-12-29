> [!SUMMARY] In 60 seconds
>
> - Kafka orders records only inside one partition. Records with the same key go to one partition, in send order.
> - acks=all with min.insync.replicas=2 and replication factor 3 keeps acknowledged records after one broker fails.
> - Consumers in one group share partitions. So parallelism is limited by the partition count.
> - A rebalance or crash replays records after the last committed offset. So handlers must be idempotent.
> - Lag counts records, not seconds. High lag on one partition points to a slow consumer or a hot key.

## Overview

Kafka is a replicated, append-only log. A broker is one Kafka server. Replicated means copies are kept on several brokers. Append-only means new records are added only at the end. Producers add records to a topic. A topic is split into partitions. Each partition is an ordered list of records. Every record has an offset, which is its position number in the partition. Consumers read by offset. They save their own position as committed offsets. So several groups can read the same records on their own. Any group can also replay from an earlier offset.

For a data platform engineer, Kafka is the transport between systems. It moves data from one system to another. Kafka often carries outbox events from PostgreSQL. Outbox events are messages saved next to a database change. Kafka also carries push notification pipelines and live chat events. This lesson makes the guarantees exact. It covers where order holds, what survives a broker failure, what a rebalance does to work in progress, and why consumer lag is the number to watch.

By the end you can:
- Explain ordering guarantees per partition and how keys map to partitions
- Explain acks=all, min.insync.replicas=2 and replication factor 3
- Explain committed offsets, rebalances and consumer lag
- Write a producer and a consumer that commit offsets by hand

## Engineering context

Imagine a fintech app with orders, deposits, push events and profile changes. Each service writes to its own PostgreSQL database. Other teams need those changes. The notifications team needs deposit confirmations. Analytics needs order history. Support needs chat messages. Direct HTTP calls tie every consumer to every producer. A failed call loses the event, unless someone builds retry logic. A shared log separates them. The producer writes once. Each consumer group reads at its own speed. A new consumer can replay old records to rebuild its state.

Interviewers ask hard questions here. If a customer places two orders in a row, does the order consumer see them in order? If a broker dies during a deposit burst, can an acknowledged deposit disappear? If one consumer pod is slow, what happens to the other pods? A pod is one running copy of a service. If the team adds consumers, does throughput double? Each answer depends on three things: partition count, replication settings and offset handling. This lesson covers all three.

## Technical deep dive

### Log, topics and partitions

A record has a key, a value, headers and a timestamp. A topic is a name for a set of partitions. A partition is the unit of ordering, storage and parallelism. Parallelism means work running at the same time. Each partition is a folder of segment files. A segment file is one piece of the log on disk. The partition lives on one leader broker. Copies live on follower brokers.

| Term | Meaning |
|---|---|
| Offset | Position number of a record inside one partition. Never reused, never changes. |
| Log end offset (LEO) | The offset the next new record will get. |
| Committed offset | The next offset a consumer group will read for a partition. |
| Leader | The one copy that handles reads and writes for a partition. |
| ISR | In-sync replicas: the copies that recently caught up with the leader. |

A consumer that committed offset 41 has processed records 0 to 40. It will read record 41 next. This one-position difference causes the most confusion in offset code.

> [!ANALOGY] Think of it like
>
> A partition works like a numbered ticket roll at a deli counter. Numbers only go up. Each group keeps its own place on the roll. The comparison breaks here. A deli ticket is torn off once. A Kafka record stays on the log until retention removes it. Many groups can read it.

A partition with four records. A group has committed offset 2:

```text
partition 0     offset   0    1    2    3
                record   a    b    c    d
                LEO = 4  (the next append gets offset 4)
group "billing" committed offset = 2
                processed: a, b      next read: c (offset 2)
```

> [!KEY] Key idea
>
> The committed offset is the next offset to read, not the last one processed.


### Retention and compaction

A partition is stored as segment files. Only the newest segment takes writes. It is the active segment. Retention works on closed segments. Closed means full and no longer written. So a record can live longer than its retention setting. It stays until its whole segment can be deleted.

- `cleanup.policy=delete` is the default. It removes whole segments older than `retention.ms`. The default is 7 days (`log.retention.hours=168`). Use it for event history.
- `cleanup.policy=compact` keeps only the latest record for each key. It removes older records for that key. A record with a null value is a tombstone. A tombstone marks the key for deletion. Use compaction for changelog or state topics. A changelog is a log of changes. In these topics, only the current value per key matters. For example, a snapshot of a row's current state.
- `cleanup.policy=compact,delete` does both. It keeps the latest value for each key. It also deletes old segments.

Compaction does not keep history. If consumers need every order status change, compaction removes them.

> [!WARNING] Watch out
>
> Compaction keeps only the latest value for each key. If a consumer needs every status change, compaction removes the history it needs. So event topics need delete retention.

A topic that keeps only the latest balance for each account. Tombstones are removed after one day:

```properties
cleanup.policy=compact
min.cleanable.dirty.ratio=0.5
min.compaction.lag.ms=60000
delete.retention.ms=86400000
```

> [!KEY] Key idea
>
> Use delete for event history and compaction for current state. Remember that compaction keeps no history.


### Keys, partitioners and ordering

A partitioner decides which partition gets a record. The default partitioner in the Java client hashes the key bytes with murmur2. Then it takes the result modulo the partition count. Modulo means the remainder after division. The same key goes to the same partition, as long as the partition count stays the same. Changing the partition count changes the mapping for new records. So order for one key can break at that change.

| Scenario | Partition choice | Ordering you get |
|---|---|---|
| Same key that is not null, e.g. `accountId` | Hash of the key | Full order for that key |
| Different keys | Different hashes, possibly the same partition | No order between keys |
| Null key | Sticky partitioner (Java client, KIP-480, since 2.4). It fills one batch for one partition, then switches. | Load spread out, no per-key order |
| Two partitions in one topic | Each has its own offsets | No order across partitions, even with the same timestamps |

Kafka orders records only inside one partition. If a consumer needs all events for one account in order, give every event for that account the same key.

```mermaid
flowchart LR
  K["Key accountId"] --> H["Hash mod partition count"]
  H --> P["Same partition for the same key"]
  P --> O["Order kept for that account"]
```

*Same key, same hash, same partition.*

Give every event for one account the same key, so they share a partition:

```java
var record = new ProducerRecord<String, String>("account-events", accountId, eventJson);
producer.send(record, (metadata, error) -> {
    if (error == null) {
        System.out.printf("account=%s partition=%d offset=%d%n",
            accountId, metadata.partition(), metadata.offset());
    }
});
```

> [!KEY] Key idea
>
> Records with the same key share a partition, so their order holds. That is the only ordering Kafka gives you.


### Replication, ISR and acks

Each partition has a leader. It also has follower replicas on other brokers. A replica is one copy of the partition. Producers and consumers talk only to the leader. Followers fetch new records from the leader. A follower that falls behind by more than `replica.lag.time.max.ms` (default 30 seconds) leaves the ISR.

The `acks` setting on the producer decides when a write counts as a success.

| acks | Success means | Loss risk on leader crash |
|---|---|---|
| 0 | Sent to the network | High. No confirmation at all. |
| 1 | Written to the leader | Medium. Lost if the leader dies before copies are made. |
| all (-1) | Written to every replica in the ISR | Low. Acknowledged records survive one broker failure, if min.insync.replicas is met. |

`min.insync.replicas` sets the smallest ISR size that still accepts `acks=all` writes. With replication factor 3 and min.insync.replicas 2, the leader plus one follower is enough. If the ISR shrinks to one replica, producers get `NotEnoughReplicas` errors. Writes stop. The system chooses to lose availability rather than lose acknowledged data.

> [!WARNING] Watch out
>
> acks=all alone is not enough. Without min.insync.replicas=2, it only means the replicas in the ISR right now. Set min.insync.replicas, and watch for the ISR getting smaller.

```mermaid
flowchart TD
  S["Producer sends with acks all"] --> Q{"ISR has at least 2 replicas?"}
  Q -->|"Yes"| L["Leader and followers store record"]
  L --> A["Acknowledge producer"]
  Q -->|"No"| E["NotEnoughReplicas error"]
```

*Writes stop when the ISR is too small. Kafka does not confirm data that could be lost.*

> [!ANALOGY] Think of it like
>
> A group chat counts a message as delivered only after enough members have it. If too few members are online, the chat refuses new messages. It does not lose them. The comparison breaks here. A chat shows a sent message right away. Kafka confirms only after the in-sync replicas hold the record.

With replication factor 3 (RF 3) and min.insync.replicas 2, one broker loss is safe. No acknowledged record is lost, and writes continue. With two broker losses, writes stop until a replica returns. If the leader itself is the broker that died, reads and writes for its partitions pause. They pause until the controller picks a new leader from the ISR. The controller is the broker that manages partition leaders.

`unclean.leader.election.enable` defaults to false. If the leader dies and no ISR member is left, the partition waits for an ISR member to return. Setting it to true lets an out-of-sync replica become leader. Availability comes back. But records the old leader had acknowledged can be lost.

Create a topic with three replicas and at least two in-sync replicas for writes:

```bash
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic orders \
  --partitions 6 --replication-factor 3 \
  --config min.insync.replicas=2 \
  --config unclean.leader.election.enable=false
```

> [!KEY] Key idea
>
> Set acks=all with min.insync.replicas=2 and replication factor 3, so acknowledged records survive one broker loss.


### Producer batching and idempotence

The producer collects records for each partition into batches. A batch is a group of records sent together. A batch is sent when it reaches `batch.size` bytes (default 16384). It is also sent when the `linger.ms` wait time runs out. The Kafka 4.0 default for `linger.ms` is 5. Earlier versions default to 0. Compression runs on each batch. So larger batches compress better. `compression.type` defaults to none. lz4 and zstd are common choices.

The idempotent producer is the default in Kafka 3.0 and later (`enable.idempotence=true`). The broker gives the producer an ID. Each batch carries a sequence number for each partition. The broker drops a batch it has already stored. So retries do not create duplicates. These guarantees hold while the producer session lives:

- A retried batch is written once. Order inside the partition holds, even with several requests in flight. Up to 5 requests can be in flight per connection.
- The idempotent producer does not stop your app from sending the same business event twice. If your code calls `send` twice for one order, two records exist.
- After a restart, the producer gets a new producer ID. A send from before the crash can be retried after the restart, and then it can duplicate. Kafka transactions close that gap. You set a `transactional.id` for them.

> [!INTERVIEW] In the interview
>
> If asked whether Kafka prevents duplicates, say what the idempotent producer covers. It covers retries within one producer session. A strong answer adds this: a second business send is still a second record. So the consumer must check an event id.

A producer set up for durable, idempotent writes:

```java
Properties props = new Properties();
props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
props.put(ProducerConfig.ACKS_CONFIG, "all");
props.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
props.put(ProducerConfig.LINGER_MS_CONFIG, 5);
props.put(ProducerConfig.BATCH_SIZE_CONFIG, 16384);
props.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "zstd");
KafkaProducer<String, String> producer = new KafkaProducer<>(props);
```

> [!KEY] Key idea
>
> Idempotence stops retry duplicates, not repeated application sends, so keep an event id in every record.


### Consumer groups and partition assignment

A consumer group is a set of consumers that share one group ID. Kafka assigns each partition of a subscribed topic to at most one consumer in the group. A consumer can hold many partitions. Different groups each get every record. So one topic can feed several separate pipelines.

| Consumers in group | Partitions per topic | Result |
|---|---|---|
| 1 | 5 | One consumer reads all 5 partitions |
| 5 | 5 | One partition each |
| 8 | 5 | Three consumers sit idle; they hold no partitions |

Parallelism means work running at the same time. Inside one group, the partition count sets the limit. Adding consumers past that count adds standby capacity for failover. It does not add throughput (records processed per second).

> [!ANALOGY] Think of it like
>
> Consumers in a group work like supermarket checkout lanes. Each lane serves one queue at a time. An extra cashier with no queue waits idle. The comparison breaks here. A lane can serve any shopper. A partition is owned by one consumer in the group at a time.

Assignors decide the mapping. An assignor is the rule that does the mapping. Range and round-robin assign partitions per topic or evenly across consumers. Sticky tries to keep old assignments. Cooperative-sticky combines sticky assignment with incremental rebalancing. Incremental means only some partitions move.

A consumer that uses the cooperative assignor and a stable identity:

```properties
group.id=billing-service
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
group.instance.id=billing-pod-1
enable.auto.commit=false
```

> [!KEY] Key idea
>
> Parallelism inside one group is capped by the partition count, and extra consumers only add failover.


### Rebalances

A rebalance happens when group members or subscriptions change. It also happens when a member misses a deadline.

- A consumer joins, leaves or crashes.
- A member misses heartbeats for longer than `session.timeout.ms`. Heartbeats are small check-in messages. The default is 45 seconds in the Java client since Kafka 3.0.
- A member takes longer than `max.poll.interval.ms` between `poll` calls. A poll call asks Kafka for the next records. The default is 5 minutes. Slow batch processing can trigger this.
- The subscribed topic gets more partitions.

Two protocols matter here:

| Protocol | Behaviour | Cost |
|---|---|---|
| Eager | Every member gives up all partitions, then rejoins | A full stop for the whole group |
| Cooperative (incremental) | Only partitions that move are taken away | Other partitions keep working |

Static membership (`group.instance.id`) lets a member restart within `session.timeout.ms`. It gets its old assignment back, with no rebalance. Kafka 4.0 adds a new rebalance protocol. You set it with `group.protocol=consumer` (KIP-848). The broker computes the assignments. Changes are incremental.

Rebalances can cause duplicate processing. A partition that moves to another consumer resumes from the last committed offset. So records processed after that commit run again.

```mermaid
flowchart LR
  C["Consumer A crashes before commit"] --> T["Session timeout"]
  T --> M["Partition moves to consumer B"]
  M --> R["B resumes from last commit"]
  R --> P["Records processed twice"]
```

*Records after the last commit run again.*

A rebalance moves partition 2 after a crash, before the commit:

```text
10:02:11  consumer-A  polls partition 2, offsets 900..919
10:02:12  consumer-A  processes 900..915, then crashes before committing
10:02:14  group       session timeout, partition 2 moves to consumer-B
10:02:14  consumer-B  resumes partition 2 at committed offset 900
10:02:15  consumer-B  processes 900..915 again
```

> [!KEY] Key idea
>
> A rebalance replays records after the last commit. So the handler must be idempotent.


### Offsets, commits and lag

A commit stores the next offset to read for a group, topic and partition. Kafka keeps commits in an internal topic named `__consumer_offsets`. When you commit decides the delivery guarantee. Delivery guarantee means how many times a record can be handled.

- **Auto commit** saves the position on a timer. It does this even if the handler did not finish. A crash after the commit, but before processing, skips records. That is at-most-once behaviour.
- **Commit after processing** gives at-least-once delivery. A crash between processing and commit replays records after the last commit. The handler must be idempotent.
- **Commit per message** is safe but slow. **Commit per batch** is faster, but more records replay after a crash. This trade-off is a real design choice.

Lag is the number of records a group has not yet committed:

    LAG = LOG-END-OFFSET - CURRENT-OFFSET   (per partition, per group)

Lag counts records, not seconds. Steady lag can be normal under load. Lag that grows over time means the consumer is slower than the producer. One partition with high lag, and the rest at zero, points to a hot key or a stuck consumer. A hot key gets far more records than the other keys. It does not point to the group as a whole.

Check lag per partition for one group. Partition 2 is behind:

```text
$ kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group billing-service
GROUP            TOPIC     PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG
billing-service  deposits  0          10482           10490           8
billing-service  deposits  1          10311           10312           1
billing-service  deposits  2          55120           91877           36757
```

> [!KEY] Key idea
>
> Commit after processing for at-least-once delivery, and remember the committed value is the next offset to read.


### Choosing the partition count

Choose the count from three numbers. First, the largest consumer group you plan to run. Second, the throughput one partition can handle in your environment. Measure it. Do not guess. Third, the number of keys you expect. You can add partitions later, but you cannot remove them. Adding partitions changes the key mapping, as described above. So pick a number with room to grow. Do not count on later changes.

Add a salt bucket to a composite key. A salt bucket is a small number added to the key. This spreads one hot account over four partitions:

```java
String eventId = event.id();
int bucket = Math.floorMod(eventId.hashCode(), 4);
String key = accountId + "#" + bucket;
producer.send(new ProducerRecord<>("deposits", key, eventJson));
```

> [!KEY] Key idea
>
> Size the partition count for the largest consumer group, because a hot key cannot be spread by adding partitions.


A hot partition comes from skewed keys. Skewed means some keys get far more records than others. If 40 percent of deposits share one key, such as a default account or a bot account, then 40 percent of records land on one partition. More partitions do not fix this. One key still maps to one partition. Fix the key design instead. Use a composite key with a bounded suffix. Or accept that the hot key has its own ordering limit.

## Architecture

```mermaid
flowchart LR
  P["Producer with key accountId"] --> H["Murmur2 hash mod 5"]
  H --> P0["Partition 0 leader broker 2"]
  H --> P1["Partition 1 leader broker 3"]
  H --> P2["Partition 2 leader broker 1"]
  P0 --> C1["Consumer A"]
  P1 --> C2["Consumer B"]
  P2 --> C3["Consumer C"]
  C1 --> G["Group offsets in __consumer_offsets"]
  C2 --> G
  C3 --> G
```

- The producer sends each record to the leader of its partition. The key picks the partition. Records with the same key always land on the same partition.
- Each partition is ordered only inside itself. The three consumers read in parallel. They have no shared order.
- Consumers in one group share the 5 partitions, one consumer per partition. Three consumers here is fine. A sixth consumer would sit idle.
- Each consumer commits its offsets to the group offset store. This store is an internal topic, not a database.
- The diagram does not show replication. Each partition also has two follower replicas on other brokers. With acks=all, the leader waits for the in-sync followers before it confirms.

## Code walkthrough

The examples use kafkajs. kafkajs is a Kafka client library for Node, written in TypeScript. They show a keyed producer, a consumer with manual commits and a batch consumer. Check the kafkajs version you use. Consumer and producer options differ between major versions.

Producer with a key, acks=all and idempotence:

```ts
import { Kafka, Partitioners, CompressionTypes, logLevel } from 'kafkajs'

type OrderEvent = { id: string; accountId: string; type: string; occurredAt: string }

const kafka = new Kafka({
  clientId: 'orders-api',
  brokers: ['broker-1:9092', 'broker-2:9092', 'broker-3:9092'],
  logLevel: logLevel.WARN,
})

const producer = kafka.producer({
  idempotent: true,
  maxInFlightRequests: 5,
  createPartitioner: Partitioners.DefaultPartitioner,
})

export async function start() {
  await producer.connect()
}

export async function publishOrderEvents(events: OrderEvent[]) {
  await producer.send({
    topic: 'order-events',
    acks: -1,
    compression: CompressionTypes.GZIP,
    messages: events.map((event) => ({
      key: event.accountId,
      value: JSON.stringify(event),
      headers: { 'event-id': event.id },
    })),
  })
}
```

Key lines:
- `key: event.accountId` decides the order. Every event for one account goes to one partition. So the consumer sees them in send order.
- `acks: -1` is the same as `acks=all`. The send finishes only after the in-sync replicas have the batch. Without `min.insync.replicas=2` on the topic, `acks=all` only means "all replicas currently in the ISR".
- `idempotent: true` removes duplicates caused by producer retries. It does not stop a second `publishOrderEvents` call for the same order. So the consumer must check the `event-id` header.
- kafkajs has no `linger.ms` setting. Batching happens per `send` call. Pass several messages in one call to fill one request.

Consumer with manual commits, one commit per record:

```ts
import { Kafka, logLevel } from 'kafkajs'

const kafka = new Kafka({
  clientId: 'ledger-projector',
  brokers: ['broker-1:9092', 'broker-2:9092', 'broker-3:9092'],
  logLevel: logLevel.WARN,
})

const consumer = kafka.consumer({
  groupId: 'ledger-projector',
  sessionTimeout: 45000,
  heartbeatInterval: 3000,
})

async function applyToLedger(event: OrderEvent) {
  // Must be idempotent: a rebalance or crash can deliver this event twice.
}

export async function start() {
  await consumer.connect()
  await consumer.subscribe({ topics: ['order-events'] })
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value!.toString()) as OrderEvent
      await applyToLedger(event)
      await consumer.commitOffsets([
        { topic, partition, offset: (BigInt(message.offset) + BigInt(1)).toString() },
      ])
    },
  })
}
```

Key lines:
- `autoCommit: false` turns off the timer-based commit. The offset moves only when your code says so.
- The commit comes after `applyToLedger`. A crash before the commit replays this record. That is the at-least-once guarantee.
- The committed value is `offset + 1`. The commit stores the next offset to read, not the one just processed.
- `BigInt` avoids rounding errors. kafkajs gives offsets as strings.
- `sessionTimeout` and `heartbeatInterval` set how fast the broker notices a dead member. Keep `heartbeatInterval` well below `sessionTimeout`.
- The handler must be idempotent. For example, keep a table of processed events, keyed by `event.id`.
- kafkajs uses the eager rebalance protocol and a round-robin assignor. For cooperative-sticky assignment or static membership, use the Java client.

Batch consumer that marks each record as done:

```ts
await consumer.run({
  eachBatch: async ({ batch, resolveOffset, heartbeat, commitOffsetsIfNecessary, isRunning, isStale }) => {
    for (const message of batch.messages) {
      if (!isRunning() || isStale()) break
      await applyToLedger(JSON.parse(message.value!.toString()) as OrderEvent)
      resolveOffset(message.offset)
      await heartbeat()
    }
    await commitOffsetsIfNecessary()
  },
})
```

Key lines:
- `resolveOffset` marks a record as processed. kafkajs commits resolved offsets only. It does not commit records still in the loop.
- `isRunning` and `isStale` stop the loop when a rebalance has taken the batch's partitions. Without them, the loop keeps working on partitions this member no longer owns.
- `heartbeat` keeps the member in the group during a long batch. It does not stop `max.poll.interval.ms` from expiring. So keep the batch time short.
- `commitOffsetsIfNecessary` commits at the end of the batch. A crash in the middle replays only the records after the last commit.

### Reading the CLI output

Create the topic with 5 partitions, replication factor 3 and min.insync.replicas 2:

```bash
kafka-topics.sh --bootstrap-server localhost:9092 --create --topic order-events \
  --partitions 5 --replication-factor 3 --config min.insync.replicas=2
```

Describe the topic. The output below is an example. Your output will differ:

```text
Topic: order-events  TopicId: 6Xq9bV0aQeWk1mZr3sLh2A  PartitionCount: 5  ReplicationFactor: 3  Configs: min.insync.replicas=2
	Topic: order-events  Partition: 0  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
	Topic: order-events  Partition: 1  Leader: 3  Replicas: 3,1,2  Isr: 3,1,2
	Topic: order-events  Partition: 2  Leader: 1  Replicas: 1,2,3  Isr: 1,2
	Topic: order-events  Partition: 3  Leader: 2  Replicas: 2,1,3  Isr: 2,1,3
	Topic: order-events  Partition: 4  Leader: 3  Replicas: 3,2,1  Isr: 3,2,1
```

Columns:
- **Partition** is the partition number.
- **Leader** is the broker ID that handles reads and writes for it.
- **Replicas** lists all assigned replicas. The first one is the preferred leader, the one Kafka tries to use as leader.
- **Isr** lists the replicas in sync right now. In partition 2, broker 3 is missing from the ISR. So the partition has 2 in-sync replicas. That still meets min.insync.replicas 2, so acks=all writes succeed. One more broker loss would stop writes there.
- If you get an alert on produce errors, first check for a replica that has been missing from Isr for a long time.

Describe the group. This output is also an example:

```text
GROUP             TOPIC         PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG  CONSUMER-ID                 HOST        CLIENT-ID
ledger-projector  order-events  0          18402           18410           8    ledger-projector-6f1c-0c2a  /10.0.4.17  ledger-projector
ledger-projector  order-events  1          20115           20115           0    ledger-projector-6f1c-0c2a  /10.0.4.17  ledger-projector
ledger-projector  order-events  2          9731            9950            219  ledger-projector-9a77-41be  /10.0.4.23  ledger-projector
ledger-projector  order-events  3          15520           15521           1    ledger-projector-9a77-41be  /10.0.4.23  ledger-projector
ledger-projector  order-events  4          12044           12044           0    ledger-projector-6f1c-0c2a  /10.0.4.17  ledger-projector
```

Columns:
- **CURRENT-OFFSET** is the committed offset: the next record the group reads for that partition.
- **LOG-END-OFFSET** is the offset the next new record will get. Records below it already exist.
- **LAG** is LOG-END-OFFSET minus CURRENT-OFFSET. Partition 2 has 219 records waiting. The others are nearly caught up.
- **CONSUMER-ID**, **HOST** and **CLIENT-ID** show who owns the partition. A partition with no owner shows a dash in these columns, and its lag grows.
- Here one member owns partitions 0, 1 and 4, and the other owns 2 and 3. Lag on one partition only, while the others are small, points to a slow consumer or a hot key, not a broken group.

## Practical implementation

The lab for this lesson is `lab-kafka`. Do the steps on a local cluster with three brokers. A Docker Compose file with three brokers is a starting point.

1. Start the cluster. Create `order-events` with 5 partitions, replication factor 3 and min.insync.replicas 2. Use the `--create` command above. Expected: `--describe` shows 5 partitions, each with 3 replicas and 3 in Isr.
2. Write a producer script. It sends 1000 events across 10 account keys. Use the producer code above. Expected: each account's events have increasing `occurredAt` values when read from one partition.
3. Start the consumer code above with group `ledger-projector`. Expected: after the first run, `--describe --group ledger-projector` shows LAG 0 on every partition.
4. Stop one broker with `docker stop`. Send 200 more events. Expected: sends still succeed, because the ISR has 2 replicas.
5. Stop a second broker. Send again. Expected: sends fail with a `NotEnoughReplicas` error. Record the error text. Then restart both brokers.
6. Start a second consumer instance in the same group. Expected: the consumer log shows a rebalance. The partitions split between the two instances.
7. Kill the consumer instance that holds partitions with waiting records. Watch LAG on those partitions. Expected: LAG rises briefly, then falls to 0 after the other instance takes over.

Evidence to paste: the `--describe` output from steps 1 and 4. Paste the `NotEnoughReplicas` error from step 5. Paste the `--describe --group` output from step 7, with the two lag values. Add one sentence: which records were replayed after step 7, and why.

## Common mistakes

- **Assuming global order on a topic.** Order holds only inside one partition. Fix: key records by the entity whose order matters. State the ordering scope in the design.
- **Expecting more consumers to add throughput.** Consumers above the partition count sit idle. Fix: set the partition count for the largest consumer group you need. Do it before you create the topic.
- **Committing before processing.** A crash after the commit loses the record. Fix: commit after the handler succeeds. Make the handler idempotent.
- **Treating `acks=all` alone as safety.** Without min.insync.replicas, `acks=all` only means the current ISR. Fix: set min.insync.replicas=2 with RF 3. Watch for ISR shrinkage.
- **Assuming the idempotent producer prevents all duplicates.** It stops retry duplicates within one session only. Fix: put an event id in the record. Skip repeats in the consumer.
- **Letting handler time exceed max.poll.interval.ms.** The consumer is removed from the group, and the rebalance repeats. Fix: limit batch size and work per record. Tune the interval for the real processing time.
- **Using a hot key for a high-volume entity.** One key means one partition, however many partitions the topic has. Fix: measure the key distribution, use a composite key, and accept the ordering limit for the hot key.
- **Reading lag as seconds.** LAG counts records, not time. Fix: pair it with the age of the oldest unprocessed record, measured from the timestamp, when you need a time alert.

## What you can skip

- **Broker tuning** (heap size, network threads, log flush settings). Interviews need the replication and offset rules, not tuning. Tune after you measure a real problem.
- **KRaft internals.** KRaft is Kafka's built-in metadata system. You need to know the cluster no longer depends on ZooKeeper in Kafka 4.0 and later. ZooKeeper was the older metadata system. The metadata protocol is not needed for this role's questions.
- **Tiered storage.** It moves old segments to object storage, a cloud file store. It changes cost. It does not change the ordering or delivery guarantees in this lesson.

## References

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [kafkajs getting started](https://kafka.js.org/docs/getting-started)
- [Debezium documentation](https://debezium.io/documentation/)
