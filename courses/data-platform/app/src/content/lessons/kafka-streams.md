> [!SUMMARY] In 60 seconds
>
> - Kafka Streams runs stateful processing inside your app. Partitions decide how the work is split.
> - A KStream is a list of facts. A KTable is the latest value for each key. Pick the type by what a record means.
> - A stream-table join is a lookup done when the record is processed. A missing table row gives a null, not an error.
> - Event time drives windows. Stream time moves only when new records arrive.
> - Built-in suppress can hold a quiet key forever. A wall-clock punctuation is the fallback when output must not wait for traffic.
> - Exactly-once in Kafka Streams covers Kafka writes only. A database sink needs idempotent upserts.

## Overview

Kafka Streams is a Java library. It runs stateful stream processing inside your application. It reads topics, changes records, joins them with reference data, and keeps state in local stores. It writes results back to Kafka. You do not run a separate cluster. To scale, you run more instances. Kafka partitions decide how the work is split.

Interviews test these topics:
- The record types (stream or table).
- What makes an operation stateful.
- How joins depend on the key and the partition layout.
- How time drives windows and suppression.
- How state survives a crash.

This lesson uses a Kafka Streams topology for push notifications. Its suppression choice shows where the built-in rules cause problems.

By the end you can:
- Explain KStream vs KTable with the push join example
- Explain stream time vs wall-clock time, and why built-in suppress stalled
- Explain how state stores recover after a crash
- Count partitions per thread for a topology

## Engineering context

A push campaign reaches a user on several devices. The system records send, not-send and open events from different sources. They arrive at different times. The pipeline must remove duplicates. It must add the campaign title and the member id. It must count opens per campaign per hour.

An open event can arrive before its campaign. A duplicate can come from a second device. A window's count should be sent once, when the window is complete. A low-traffic campaign may never get the record that closes its window.

A trading app has the same problems. It tracks rolling exposure per account. It runs velocity checks on deposits.

## Technical deep dive

### KStream, KTable and GlobalKTable

| Type | What a record means | Key behaviour | Storage | Typical use |
|---|---|---|---|---|
| KStream | an event: one fact, independent of others | each record is separate | none beyond the topic | events, clicks, sends |
| KTable | the latest value per key (a changelog) | a null value deletes the key | state store per task | reference data, current state |
| GlobalKTable | the latest value per key, for all keys | every instance holds all partitions | full copy per instance | small reference data |

A KTable is built from a topic keyed by the table key. A key is the field that identifies a record. A campaign table can be built with `stream(...).toTable()`. A contact table can be built with `table(...)`. A GlobalKTable needs no co-partitioning, because every instance has every key. The cost is memory. It grows with the number of instances.

> [!ANALOGY] Think of it like
>
> Think of a bank statement and an account balance. The statement lists every transaction in order, like a KStream. The balance is the latest value for each account, like a KTable. The comparison has a limit. A balance is rarely removed, but a KTable key disappears when a null value is written for it.

Declaring one of each kind on a builder:

```java
StreamsBuilder builder = new StreamsBuilder();
KStream<String, String> clicks = builder.stream("clicks");
KTable<String, String> campaigns = builder.table("campaigns");
GlobalKTable<String, String> regions = builder.globalTable("regions");
```

> [!KEY] Key idea
>
> A KStream is a list of facts. A KTable is the latest value for each key. Choose the type by what a record means.

### Stateless and stateful operations

| Operation | Stateful | Can repartition |
|---|---|---|
| `filter`, `mapValues`, `peek` | no | no |
| `map`, `selectKey`, `flatMap` | no | yes, before the next key-based operation |
| `groupBy`, `groupByKey` with `count`, `reduce`, `aggregate` | yes | yes |
| `join` (stream-table, stream-stream, table-table) | yes | yes |
| `process` with a named store | yes | only if it changes keys |

`selectKey` does not write to Kafka by itself. It marks the stream as needing a repartition. A repartition means moving records to new partitions by their new key. The next key-based operation writes to an internal topic. The topic is named `<application.id>-<name>-repartition`. Then it reads the records back with the new key. A topology with three `selectKey` calls has three internal hops.

Give every operation a fixed name with `Named.as`. This keeps the topic and store names stable across releases. A renamed store starts empty, so its history is lost.

A stateless filter and a stateful count, each with a fixed name:

```java
builder.stream("contacts", Consumed.with(Serdes.String(), contactSerde))
    .filter((key, value) -> value.campaignId() != null, Named.as("drop-unassigned"))
    .selectKey((key, value) -> value.campaignId())
    .groupByKey(Grouped.as("campaign-contacts"))
    .count(Materialized.as("campaign-contact-count"))
    .toStream()
    .to("campaign-contact-counts", Produced.with(Serdes.String(), Serdes.Long()));
```

> [!KEY] Key idea
>
> A stateful step keeps data in a store. Give every stateful operation a stable name.

### Joins and co-partitioning

| Join | Inputs | Windowed | Co-partitioning | Notes |
|---|---|---|---|---|
| KStream-KTable `leftJoin` | stream, table | no | required | lookup at processing time, one output per stream record |
| KStream-GlobalKTable | stream, global table | no | not required | lookup on any key the stream maps to |
| KStream-KStream | two streams | yes (`JoinWindows`) | required | both sides are unbounded |
| KTable-KTable | two tables | no | required | updates propagate in both directions |

Co-partitioned means three things. The join key matches on both sides. Both topics have the same partition count. Both use the same partitioner, the rule that picks a partition for a key. Kafka Streams fails at startup if these do not match.

A stream-table join is a lookup. It happens when the stream record is processed. It does not wait for the table to catch up. If the campaign update arrives after the event, `leftJoin` returns null. Nothing reports the gap. One way to handle the null case is a branch. The branch sends the event back to the join topic and increments a retry counter. Without a retry loop, these events would go out with no title.

> [!WARNING] Watch out
>
> A join on a key that does not match the table returns null for every record. No error is raised. The output looks valid while every title is missing. Count the null joins.

```mermaid
flowchart LR
  A["Stream record arrives"] --> B{"Table row exists?"}
  B -->|"yes"| C["Emit with title"]
  B -->|"no"| D["Emit with null title"]
  D --> E["Retry path or buffer"]
```

*The lookup runs once, when the record is processed. A table row that arrives later is missed, unless the null is handled.*


A stream-table lookup that runs before the table row exists:

```text
t=10:00:01  event e-1 (campaign c-7) processed, table has no c-7 row
            leftJoin output: { e-1, title: null }
t=10:00:03  campaign c-7 update arrives in the table
t=10:00:04  event e-2 (campaign c-7) processed
            leftJoin output: { e-2, title: "Spring" }
```

> [!KEY] Key idea
>
> Joins run at processing time and need co-partitioned inputs. A missing row gives a null, not an error.

### Event time, processing time and stream time

- **Event time** is the time the event happened. Kafka Streams reads it from the record timestamp. By default, that is the producer create time. It can also come from a `TimestampExtractor`, a class that reads the time from the payload.
- **Processing time** is the wall-clock time when the record is processed.
- **Stream time** is the largest event time that a task has seen so far. It never goes down. Window closing depends on it.

Event time and stream time drive windows. Processing time drives wall-clock punctuations, which are timers. A custom suppressor that compares a payload's event time with the wall clock. It mixes the two time types.

> [!ANALOGY] Think of it like
>
> Think of a letter with a postmark. The postmark shows when it was sent. That is event time. The day you open it is processing time. The comparison has a limit. A postmark is printed once. An event time read from a payload is whatever the producer wrote.

Reading event time from the payload instead of the producer timestamp:

```java
public class EventTimeExtractor implements TimestampExtractor {
    @Override
    public long extract(ConsumerRecord<Object, Object> record, long partitionTime) {
        return ((Contact) record.value()).occurredAtMillis();
    }
}

props.put(StreamsConfig.DEFAULT_TIMESTAMP_EXTRACTOR_CLASS_CONFIG, EventTimeExtractor.class);
```

> [!KEY] Key idea
>
> Event time decides when something happened. Stream time moves forward only as records arrive. Wall-clock time is for timers, not for deciding what happened.

### Windows

| Type | Shape | API (Kafka 3.x) | Example |
|---|---|---|---|
| Tumbling | fixed size, no overlap | `TimeWindows.ofSizeAndGrace(size, grace)` | opens per campaign per hour |
| Hopping | fixed size, advances by less than size, overlaps | `TimeWindows.ofSizeAndGrace(...).advanceBy(step)` | rolling 1-hour count every 5 minutes |
| Sliding | window around each record, by time difference | `SlidingWindows.ofTimeDifferenceAndGrace(diff, grace)` | pairs of events within 10 seconds |
| Session | closes after an inactivity gap | `SessionWindows.ofInactivityGapAndGrace(gap, grace)` | user activity bursts |

> [!ANALOGY] Think of it like
>
> Think of a post box with a last collection time. Letters posted before the cutoff still count if they arrive a few minutes late. Later letters are returned. The comparison has a limit. A post box does not need new letters to know the cutoff has passed. Stream time moves only when records arrive.

Grace is how long after a window ends that late records are still accepted. A window closes when stream time passes its end plus the grace. Records that arrive later are dropped. They are counted in the `late-record-drop` metric. Set the grace on purpose. A longer grace delays results and keeps more state.

A count of contacts per campaign in one-hour windows. It accepts records up to five minutes late:

```java
KTable<Windowed<String>, Long> hourly = contacts
    .groupBy((key, value) -> value.campaignId(), Grouped.with(Serdes.String(), contactSerde))
    .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofHours(1), Duration.ofMinutes(5)))
    .count();
```

> [!KEY] Key idea
>
> Grace is a trade-off. It decides how long you wait for late data before you report. A longer grace keeps more state and delays results.

### Suppression, and why teams write their own

`Suppressed.untilWindowCloses` sends one final result per window, when the window closes. It runs on incoming records. The window closes only when stream time passes the window end plus grace. Stream time moves only when new records arrive for that task. A campaign whose last event was the final one on its partition never moves stream time forward. Its result stays in the buffer.

> [!INTERVIEW] In the interview
>
> Expect a question on why a window result does not appear for a quiet key. A strong answer names stream time, grace and the gap between event time and processing time. Then it offers a wall-clock punctuation as the fix. It also names the replay trade-off.

The built-in operator can fail to fit a low-traffic use case. The reason is that it needs a constant feed of events. A common replacement is a processor that uses a wall-clock punctuation. A punctuation is a timer that runs a function on a schedule. This one fires on a timer. It sends any buffered record that is older than the timeout. It does this whether or not new records arrive.

- The trade-off: wall-clock output depends on when the timer runs. A replay can produce a different sequence.
- A record that keeps being updated keeps resetting its arrival time. It may never be sent. Keeping the latest version for each key is the intent.

```mermaid
flowchart LR
  A["Record arrives"] --> B["Buffer latest per key"]
  B --> C{"What triggers the flush?"}
  C -->|"new records advance stream time"| D["Built-in suppress"]
  C -->|"wall clock timer fires"| E["Custom punctuation"]
```

*Only the second trigger sends a quiet key on time.*

A buffered campaign record is replaced before its 30-second timeout. A punctuation checks every 10 seconds:

```text
t=00:00  c-7 event e-1 buffered, arrival 00:00
t=00:20  c-7 event e-2 replaces e-1, arrival reset to 00:20
t=00:30  punctuation: c-7 age 10 s, not flushed
t=00:40  punctuation: c-7 age 20 s, not flushed
t=00:50  punctuation: c-7 age 30 s, forwards e-2
```

> [!KEY] Key idea
>
> Suppression that waits for new records can hold a quiet key forever. A wall-clock punctuation sends it on a timer. The cost is output that depends on replay timing.

### State stores, changelogs and recovery

A persistent store is RocksDB on local disk. RocksDB is an embedded database that Kafka Streams uses for state. Every write goes to the store. It also goes to a changelog topic, a compacted topic that keeps the latest value for each key. The topic is named `<application.id>-<store>-changelog`. When a task starts, or moves after a failure, Kafka Streams restores the store. It does this by replaying the changelog. Restore time grows with the size of the state.

```mermaid
flowchart LR
  A["Task starts or moves after failure"] --> B["Restore store from changelog"]
  B --> C["Load from last checkpoint"]
  C --> D["Resume processing"]
```

*Restore time grows with the state size. Standby replicas shorten the wait.*

A standby replica is a warm copy of a store on another instance. Setting `num.standby.replicas` creates them. A checkpoint is a saved position. After a restart, Kafka Streams replays from the last checkpoint. It does not start from the beginning.

The dedup store keeps 24 hours of window keys. Duplicates that arrive later pass through. Longer retention costs more state.

Instance settings that place the state directory, the standby copies and the changelog replication:

```properties
application.id=campaign-stream
state.dir=/var/lib/kafka-streams
num.standby.replicas=1
replication.factor=3
```

> [!KEY] Key idea
>
> A persistent store is rebuilt from its changelog after a failure. Recovery time depends on the state size.

### Threads, tasks and partitions

A task is the unit of parallel work. Each sub-topology has one task for each partition of its co-partitioned source topics. A sub-topology is a part of the topology that runs with no repartition in between. Each thread in an instance runs some of the tasks. Threads beyond the number of tasks sit idle.

A common sizing shortcut multiplies topics by partitions and divides by threads, such as `(5 x 12) / 3 = 20` partitions per thread. Kafka Streams does not count this way. Count tasks instead. Each repartition boundary starts a new sub-topology. Each sub-topology has as many tasks as its source partitions, for example 5. Run `topology.describe()` to list the sub-topologies. Then multiply their number by the partition count to get the tasks. Divide the tasks across threads and instances to get the load per thread.

Changing the partition count of an input topic changes which partition each existing key goes to. Keys then move. The order across the change is lost. Co-partitioned tables may stop matching.

Listing the sub-topologies of a built topology and setting the thread count:

```java
Topology topology = builder.build();
for (TopologyDescription.Subtopology sub : topology.describe().subtopologies()) {
    System.out.println("sub-topology " + sub.id() + " nodes=" + sub.nodes().size());
}
props.put(StreamsConfig.NUM_STREAM_THREADS_CONFIG, 4);
```

> [!KEY] Key idea
>
> Tasks, not topics times partitions, set the parallelism. Threads beyond the task count sit idle.

### Processing guarantees

| Setting | Behaviour | Cost |
|---|---|---|
| `at_least_once` (default) | output and state written, then offsets committed; a crash replays | commit interval default 30 s |
| `exactly_once_v2` | state changelog writes, outputs and input offsets committed in one transaction per task | lower commit interval, transaction overhead; downstream consumers need `read_committed` |

`exactly_once_v2` covers only writes inside Kafka. A database sink still needs idempotent upserts. An upsert is a write that inserts a row or updates it if it exists. Idempotent means that running it twice gives the same result.

Turning on Kafka's transactional processing inside the Streams app:

```properties
application.id=campaign-stream
processing.guarantee=exactly_once_v2
commit.interval.ms=100
```

> [!KEY] Key idea
>
> exactly_once_v2 covers Kafka writes only. A database sink still needs idempotent upserts keyed by a stable id.

## Architecture

The push topology in outline. Each `selectKey` causes a repartition. The retry branch loops back to the join topic:

```mermaid
flowchart LR
  A["Send not-send open topics"] --> B[Join events topic]
  B --> C[Dedup with window store]
  C --> D[selectKey campaignId]
  D --> E[leftJoin campaign KTable]
  E --> F{Title present}
  F -->|yes| G[selectKey contactId]
  G --> H[leftJoin contact KTable]
  H --> I[Final topic]
  F -->|no| J[Retry to join topic]
  J --> B
```

- Deduplication runs before the joins. Each `selectKey` adds a repartition topic. The join's key must match that topic.
- The retry edge is a topic write and a read again. A retry counter limits how many times it runs.

## Code walkthrough

The snippets below are written for Java 21 and Kafka Streams 3.7. The snippets cover the store builder, the `leftJoin`, a custom suppress processor, the windowed count and the tests.

### Topology: dedup, enrichment and windowed count (adapted, with a count added)

```java
package example.streams;

import java.time.Duration;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KeyValue;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.Topology;
import org.apache.kafka.streams.kstream.BufferConfig;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Grouped;
import org.apache.kafka.streams.kstream.Joined;
import org.apache.kafka.streams.kstream.KStream;
import org.apache.kafka.streams.kstream.KTable;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.kstream.Suppressed;
import org.apache.kafka.streams.kstream.TimeWindows;
import org.apache.kafka.streams.state.Stores;
import org.springframework.kafka.support.serializer.JsonSerde;

public class PushTopology {

    public record Campaign(String campaignId, String title) {}

    public record Event(String eventId, String campaignId, String contactId, String title) {
        public Event withTitle(String newTitle) {
            return new Event(eventId, campaignId, contactId, newTitle);
        }
    }

    public static final String DEDUP_STORE = "event-dedup-store";

    public static Topology build() {
        StreamsBuilder builder = new StreamsBuilder();
        JsonSerde<Event> eventSerde = new JsonSerde<>(Event.class);
        JsonSerde<Campaign> campaignSerde = new JsonSerde<>(Campaign.class);

        builder.addStateStore(Stores.windowStoreBuilder(
                Stores.persistentWindowStore(DEDUP_STORE, Duration.ofMinutes(1440), Duration.ofMinutes(1440), false),
                Serdes.String(), Serdes.Long()));

        KTable<String, Campaign> campaigns = builder
                .stream("campaigns", Consumed.with(Serdes.String(), campaignSerde))
                .toTable();

        KStream<String, Event> enriched = builder
                .stream("events", Consumed.with(Serdes.String(), eventSerde))
                .process(DedupProcessor::new, DEDUP_STORE)
                .selectKey((eventId, e) -> e.campaignId())
                .leftJoin(campaigns,
                        (e, c) -> c == null ? e : e.withTitle(c.title()),
                        Joined.with(Serdes.String(), eventSerde, campaignSerde));

        enriched.to("enriched-events", Produced.with(Serdes.String(), eventSerde));

        enriched
                .groupByKey(Grouped.with(Serdes.String(), eventSerde))
                .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofHours(1), Duration.ofMinutes(10)))
                .count()
                .suppress(Suppressed.untilWindowCloses(BufferConfig.unbounded()))
                .toStream()
                .map((window, count) -> KeyValue.pair(window.key() + "@" + window.window().start(), count))
                .to("campaign-hourly-counts", Produced.with(Serdes.String(), Serdes.Long()));

        return builder.build();
    }
}
```

Explanation:

- The dedup store uses these settings: 1440-minute retention and window size. `retainDuplicates` is false. Each duplicate is a `put` with the same key and timestamp. Keeping duplicates would waste space.
- `selectKey` and then `leftJoin` is the enrichment step. The join keeps the key. So the `groupByKey` after it needs no new repartition. The join's repartition is the only one at that step.
- The `leftJoin` returns the event as it is when there is no campaign. Production code should send that case to a retry path.
- `suppress(untilWindowCloses)` is the built-in behaviour that the custom processor replaces. This count has the same stall problem described above.

### Dedup processor (the dedup step)

```java
package example.streams;

import java.time.Duration;
import org.apache.kafka.streams.processor.api.Processor;
import org.apache.kafka.streams.processor.api.ProcessorContext;
import org.apache.kafka.streams.processor.api.Record;
import org.apache.kafka.streams.state.WindowStore;
import org.apache.kafka.streams.state.WindowStoreIterator;

public class DedupProcessor implements Processor<String, PushTopology.Event, String, PushTopology.Event> {

    private static final long RETENTION_MS = Duration.ofMinutes(1440).toMillis();

    private ProcessorContext<String, PushTopology.Event> context;
    private WindowStore<String, Long> store;

    @Override
    public void init(ProcessorContext<String, PushTopology.Event> context) {
        this.context = context;
        this.store = context.getStateStore(PushTopology.DEDUP_STORE);
    }

    @Override
    public void process(Record<String, PushTopology.Event> record) {
        long now = record.timestamp();
        boolean seen;
        try (WindowStoreIterator<Long> hits = store.fetch(record.key(), now - RETENTION_MS, now)) {
            seen = hits.hasNext();
        }
        if (!seen) {
            store.put(record.key(), now, now);
            context.forward(record);
        }
    }
}
```

Explanation:

- The record key is the event id. So the source topic must use the event id as its key. Otherwise dedup does not work.
- `fetch` returns an iterator that holds store resources. Close it with try-with-resources, which closes it automatically.
- The check and the `put` run in one task. Dedup works per key, so the key must stay stable.

### Wall-clock suppression processor (custom suppress processor)

```java
package example.streams;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.apache.kafka.streams.KeyValue;
import org.apache.kafka.streams.processor.PunctuationType;
import org.apache.kafka.streams.processor.api.Processor;
import org.apache.kafka.streams.processor.api.ProcessorContext;
import org.apache.kafka.streams.processor.api.Record;
import org.apache.kafka.streams.state.KeyValueIterator;
import org.apache.kafka.streams.state.KeyValueStore;

public class WallClockSuppressProcessor implements Processor<String, PushTopology.Event, String, PushTopology.Event> {

    public static final String STORE = "wall-clock-suppress-store";

    public record Buffered(long arrivedAt, PushTopology.Event event) {}

    private final Duration timeout;
    private final Duration interval;
    private ProcessorContext<String, PushTopology.Event> context;
    private KeyValueStore<String, Buffered> store;

    public WallClockSuppressProcessor(Duration timeout, Duration interval) {
        this.timeout = timeout;
        this.interval = interval;
    }

    @Override
    public void init(ProcessorContext<String, PushTopology.Event> context) {
        this.context = context;
        this.store = context.getStateStore(STORE);
        context.schedule(interval, PunctuationType.WALL_CLOCK_TIME, this::flush);
    }

    @Override
    public void process(Record<String, PushTopology.Event> record) {
        store.put(record.key(), new Buffered(context.currentSystemTimeMs(), record.value()));
    }

    private void flush(long now) {
        List<String> due = new ArrayList<>();
        try (KeyValueIterator<String, Buffered> all = store.all()) {
            while (all.hasNext()) {
                KeyValue<String, Buffered> kv = all.next();
                if (now - kv.value.arrivedAt() >= timeout.toMillis()) {
                    due.add(kv.key);
                }
            }
        }
        for (String key : due) {
            Buffered buffered = store.get(key);
            store.delete(key);
            context.forward(new Record<>(key, buffered.event(), now));
        }
    }
}
```

Explanation:

- `schedule(..., WALL_CLOCK_TIME, ...)` fires on the timer. It does not depend on traffic. This is the fix for the stall.
- The arrival time comes from `context.currentSystemTimeMs()`, not `System.currentTimeMillis()`. The test driver controls that clock, so a test can move time forward. Real code gets the same value.
- The keys are collected first and changed afterwards. Changing a store while you loop over it is not safe.
- Each `put` resets the arrival time. So a key that is updated faster than the timeout is never sent. This is the trade-off named above.

### Tests with TopologyTestDriver

```java
package example.streams;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.Properties;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.StreamsConfig;
import org.apache.kafka.streams.TestInputTopic;
import org.apache.kafka.streams.TestOutputTopic;
import org.apache.kafka.streams.TopologyTestDriver;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.state.Stores;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.support.serializer.JsonSerde;

class PushTopologyTest {

    private static final JsonSerde<PushTopology.Campaign> CAMPAIGN = new JsonSerde<>(PushTopology.Campaign.class);
    private static final JsonSerde<PushTopology.Event> EVENT = new JsonSerde<>(PushTopology.Event.class);

    private static Properties props() {
        Properties p = new Properties();
        p.put(StreamsConfig.APPLICATION_ID_CONFIG, "push-test");
        p.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "dummy:9092");
        return p;
    }

    @Test
    void duplicateIsDroppedAndTitleIsJoined() {
        try (TopologyTestDriver driver = new TopologyTestDriver(PushTopology.build(), props())) {
            TestInputTopic<String, PushTopology.Campaign> campaigns =
                    driver.createInputTopic("campaigns", new StringSerializer(), CAMPAIGN.serializer());
            TestInputTopic<String, PushTopology.Event> events =
                    driver.createInputTopic("events", new StringSerializer(), EVENT.serializer());
            TestOutputTopic<String, PushTopology.Event> out =
                    driver.createOutputTopic("enriched-events", new StringDeserializer(), EVENT.deserializer());

            campaigns.pipeInput("10", new PushTopology.Campaign("10", "Hello"));
            events.pipeInput("evt-1", new PushTopology.Event("evt-1", "10", "c1", null));
            assertEquals("Hello", out.readValue().title());

            events.pipeInput("evt-1", new PushTopology.Event("evt-1", "10", "c1", null));
            assertTrue(out.isEmpty());
        }
    }

    @Test
    void wallClockSuppressForwardsWithoutNewInput() {
        StreamsBuilder b = new StreamsBuilder();
        b.addStateStore(Stores.keyValueStoreBuilder(
                Stores.persistentKeyValueStore(WallClockSuppressProcessor.STORE),
                Serdes.String(), new JsonSerde<>(WallClockSuppressProcessor.Buffered.class)));
        b.stream("in", Consumed.with(Serdes.String(), EVENT))
                .process(() -> new WallClockSuppressProcessor(Duration.ofMinutes(1), Duration.ofSeconds(10)),
                        WallClockSuppressProcessor.STORE)
                .to("out", Produced.with(Serdes.String(), EVENT));

        try (TopologyTestDriver driver = new TopologyTestDriver(b.build(), props())) {
            TestInputTopic<String, PushTopology.Event> in =
                    driver.createInputTopic("in", new StringSerializer(), EVENT.serializer());
            TestOutputTopic<String, PushTopology.Event> out =
                    driver.createOutputTopic("out", new StringDeserializer(), EVENT.deserializer());

            in.pipeInput("evt-1", new PushTopology.Event("evt-1", "10", "c1", "Hello"));
            assertTrue(out.isEmpty());

            driver.advanceWallClockTime(Duration.ofMinutes(2));
            assertEquals("Hello", out.readValue().title());
        }
    }
}
```

Explanation:

- `TopologyTestDriver` runs the topology in memory. It needs no broker. It needs an `application.id` and a dummy bootstrap address.
- The first test checks the dedup and the join. The second test emits nothing until the wall clock moves. `advanceWallClockTime` moves the wall clock in the test.

## Practical implementation

1. Create a Gradle project on Java 21 with `kafka-streams:3.7.0`, `spring-kafka` (for `JsonSerde`) and JUnit 5. Copy the four files into `example.streams`.
2. Run `./gradlew test`. Expected: both tests pass.
3. Print `PushTopology.build().describe()`. Expected: one sub-topology for each repartition boundary. Multiply the sub-topology count by 5 to get the tasks.
4. Remove the `.process(DedupProcessor::new, DEDUP_STORE)` line and run the tests again. Expected: the dedup assertion fails. Put the line back and confirm the tests pass.
5. Lab: `lab-streams`.

Evidence to paste: the test summary, the sub-topology count and the failing assertion from step 4.

## Common mistakes

- **Expecting `suppress` to send on a quiet key.** It needs new records to move stream time. Use a wall-clock punctuation when output must not wait for traffic. Accept that the output is then not one final result per window.
- **Joining on a key that does not match the table.** Every join returns null, and nothing fails. Check the key. Count the null joins as a metric.
- **Assuming a stream-table join waits for the table.** A late table update gives a null join. Handle the null case with a retry path or a buffer.
- **Counting tasks as topics times partitions.** That is not how Kafka Streams assigns work. Count the tasks in each sub-topology with `topology.describe()`.
- **Renaming operations or stores between releases.** A renamed store starts empty and restores from scratch. Name operations with `Named.as`. Keep store names fixed.
- **Treating dedup as permanent.** A window store with 1440-minute retention forgets duplicates after 24 hours. Set the retention to the longest redelivery time the system can see.
- **Expecting end-to-end exactly-once.** `exactly_once_v2` covers Kafka writes only. A database sink needs idempotent upserts keyed by the event id.

## What you can skip

- **Interactive queries.** Serving state store reads to clients is not part of this role. The pipeline writes results to topics and a sink.
- **Custom serde internals.** The `JsonSerde` from Spring Kafka is enough for the code here. Writing a serde is a separate skill.

## References

- [Apache Kafka Streams developer guide](https://kafka.apache.org/documentation/streams/developer-guide/)
- [Kafka Streams core concepts](https://kafka.apache.org/documentation/streams/core-concepts)
- [Kafka Streams configuration reference](https://kafka.apache.org/documentation/#streamsconfigs)
- [Spring for Apache Kafka reference](https://docs.spring.io/spring-kafka/reference/)
