> [!SUMMARY] In 60 seconds
>
> - Read annotated Java by asking which layer runs the method: a proxy, a listener container or a timer.
> - A `@Transactional` call that bypasses the proxy runs without a transaction.
> - Spring rolls back on runtime exceptions by default, but not on checked ones.
> - A Kafka send and a database commit are two systems, so consumers must deduplicate.
> - Virtual threads keep blocking code simple, but a blocking call on a Netty event loop still stalls it.
> - Use `BigDecimal` for money, and bound every batch read.

## Overview

Much data platform code is Java. Kafka Streams services, chat backends, Redis client setups and migration tools are often Java. A typical outbox service is a Spring Boot app. You do not need to write Java to be useful in a data platform interview. You do need to read a Spring listener, a transactional service or a Gradle build. You must say what it does, in what order, on which thread, and what happens when it fails.

This lesson maps what you already know from TypeScript and Node onto the Java and Spring ideas that appear in data platform code. It focuses on reading. Writing Java for an interview is not the goal.

By the end you can:
- Read a Spring Kafka listener and a @Transactional service
- Explain virtual threads and the event-loop blocking issue in a chat service
- Build and run one Spring Boot app

## Engineering context

A deposit service receives a deposit request. It writes a ledger row. Then it must tell the rest of the platform that the deposit happened. The simple version does two writes: a database insert and a Kafka send. If the process crashes between them, two bad things can happen. The ledger may have the deposit with no event. Or the event may exist for a deposit that was rolled back. Trades, orders, push events and user updates have the same shape.

A `@Transactional` method, a `@KafkaListener` and a `@Scheduled` method look like normal methods. But a proxy, a listener container or a timer runs each one. To reason about failure, you must know which layer runs the code.

## Technical deep dive

### Generics and records

Java generics are checked at compile time. At runtime, the type argument is erased. So `List<String>` and `List<Integer>` are the same class. You cannot write `x instanceof List<String>`. TypeScript types are also erased. But Java adds bounds and wildcards that you will see in library code. `<T extends Comparable<T>>` means T must support comparison. `List<? extends Event>` means a list of some subtype of Event. You may read from it, but you may not add to it.

Primitives (`int`, `long`, `double`) are not objects. They cannot be type arguments. `List<int>` is invalid. `List<Integer>` boxes each value. For money, the Java code uses `BigDecimal`. Do not use `double` for amounts. Binary floating point cannot represent 0.10 exactly.

A record is a class whose fields are final. Its constructor, accessors, `equals`, `hashCode` and `toString` are generated for you. Records were finalised in Java 16 (JEP 395).

| Concept | TypeScript | Java 21 |
|---|---|---|
| Value object | `type Deposit = { id: string; amount: Decimal }` | `record Deposit(String id, BigDecimal amount) {}` |
| Read a field | `d.amount` | `d.amount()` (no `get` prefix) |
| Optional value | `T \| undefined` | `Optional<T>` |
| Generic constraint | `<T extends Comparable<T>>` | same syntax |
| Money | `Decimal` from decimal.js | `BigDecimal` |
| Structural equality | not built in | generated for records |

> [!KEY] Key idea
>
> Java generics are erased at runtime. Records generate value equality. Use `BigDecimal` for money, never `double`.

### Optional and streams

`Optional<T>` is a container that may be empty. Use `orElseThrow()`, or `map` and `orElse`. Calling `get()` without a check is like reading `undefined.x` in JavaScript. It throws `NoSuchElementException`.

The streams API is lazy. `filter`, `map` and `sorted` only build the pipeline. A terminal operation such as `toList()`, `findFirst()` or `count()` runs it. A stream can be used only once. `Stream.toList()` (Java 16) returns an unmodifiable list. Arrays in TypeScript run right away. Java streams do not. So side effects inside `map` run only when a terminal operation runs.

> [!KEY] Key idea
>
> `Optional` makes absence explicit. A stream runs only when a terminal operation is called.

### Annotations and Spring DI

Annotations are metadata. They do nothing by themselves. Spring reads them at startup and builds a graph of beans. These are the annotations you will see most:

- `@Component` marks a class as a bean. `@Service`, `@Repository` and `@RestController` are special forms. They also tell a reader the layer. `@Repository` adds exception translation for database errors.
- `@Configuration` marks a class that declares beans. Its `@Bean` methods return objects that Spring registers. Spring proxies the configuration class. So calling a `@Bean` method twice returns the same singleton.
- `@Autowired` asks Spring to inject a dependency. Constructor injection is the preferred form. The dependencies are clear, and the class can be built without Spring. Some outbox examples use field injection. It puts `@Autowired` on private fields. That works, but it hides the dependencies. It also makes the classes harder to build in a unit test.

If you know NestJS, the model is close. `@Service` plays the role of `@Injectable()`. The difference is timing. Spring reads the annotations at startup and makes proxies. NestJS uses decorators when the class is defined.

> [!KEY] Key idea
>
> Annotations do nothing by themselves. Spring reads them at startup and wraps the bean in a proxy or a listener container.

### @Transactional and self-invocation

`@Transactional` works through a proxy. Spring wraps the bean in a subclass or a proxy object. When another bean calls a `@Transactional` method, the call goes through the proxy. The proxy opens a transaction and calls the method. Then it commits or rolls back when the method returns.

```mermaid
sequenceDiagram
  participant C as Caller bean
  participant P as Proxy
  participant S as Service method
  participant DB as Database
  C->>P: Call transactional method
  P->>DB: Begin transaction
  P->>S: Run method body
  S-->>P: Return
  P->>DB: Commit or roll back
  P-->>C: Result
```

*The proxy opens and closes the transaction. So a call that skips the proxy runs without a transaction.*

Default rules to remember:

- The default propagation is `REQUIRED`. It joins the current transaction, or starts one if none exists.
- A `RuntimeException` or an `Error` causes a rollback. A checked exception commits, unless you set `rollbackFor = Exception.class`.
- `readOnly = true` is a hint. It does not stop writes in every database.

The self-invocation trap: when a method calls another `@Transactional` method on `this`, the call skips the proxy. No transaction starts for the inner method. This is the most common `@Transactional` bug in code review. The fix is to move the transactional method into another bean. Or use `TransactionTemplate` to set the transaction edge yourself.

> [!WARNING] Watch out
>
> A `@Transactional` method called from its own class runs without a transaction. The code still looks correct. Check each call that stays inside one class.

> [!INTERVIEW] In the interview
>
> You may be asked what happens to a `@Transactional` method that throws a checked exception, or that is called from its own class. A strong answer names the default rollback rule, the proxy and the self-invocation trap. Then it proposes a fix.

The transaction ends when the proxy returns. Anything that happens outside the database is not rolled back with the transaction. A Kafka send inside the method is an example. That is the reason for the outbox pattern.

> [!ANALOGY] Think of it like
>
> A bank teller window. Every customer goes through the window. The window opens the account, does the work and closes it. The analogy breaks down. A customer can walk past the window into the back office. That is what self-invocation does.

> [!KEY] Key idea
>
> A call from inside the same class skips the proxy, so no transaction starts. Move the method to another bean.

### Kafka producers and listeners

Spring Kafka wraps the Java Kafka client. `KafkaTemplate.send` returns a `CompletableFuture<SendResult>`. The outbox example sets the producer to `enable.idempotence=true`, `acks=all`, `retries=Integer.MAX_VALUE` and `max.in.flight.requests.per.connection=5`. With idempotence on, the broker drops duplicate records. Those duplicates come from producer retries within one producer session. Idempotence does not make a database commit and a Kafka send atomic.

> [!ANALOGY] Think of it like
>
> Sending a letter and a receipt through two different post offices. Each office keeps its own promise. Neither knows the other's result. The analogy breaks down. A letter is sent once. But a retry can send the same event again. That is why consumers deduplicate.

`@KafkaListener(topics = ..., groupId = ...)` binds a method to a consumer group. Spring commits the offset after the listener returns. So the handler must be idempotent.

```mermaid
flowchart LR
  A["Listener receives record"] --> B["Handler runs"]
  B --> C["Spring commits offset"]
  B -->|"crash first"| D["Record redelivered"]
  D --> B
```

*A crash before the offset commit sends the record again. So the handler runs again.*

> [!WARNING] Watch out
>
> A relay that deletes rows only after sending can send the same row again after a crash. Treat that duplicate as normal. Check that consumers handle it.

> [!KEY] Key idea
>
> Spring commits the offset after the listener returns. So the handler must be idempotent.

### JPA repositories

Spring Data JPA turns an interface into a repository at startup. Here is `interface OutboxRepository extends JpaRepository<Outbox, Long> {}` with no body. It gets `save`, `findAll`, `findById` and `deleteAll` for free. Spring reads method names and turns them into queries. For example, `findByStatusOrderByIdAsc` becomes `select ... where status = ? order by id asc`.

`@Entity` marks a class that maps to a table. `@Id` marks the primary key. `@GeneratedValue(strategy = GenerationType.IDENTITY)` uses the database identity column. Lombok `@Data` generates getters, setters, `equals` and `hashCode` at compile time. You will see it often in Java services. TypeScript has no equivalent.

> [!KEY] Key idea
>
> Spring Data builds queries from method names. Bound every read of a growing table with an order and a limit.

### Gradle and Maven layout

Both build tools use the same folder layout. `src/main/java` holds production code. `src/test/java` holds tests. `src/main/resources` holds `application.properties` or `application.yml`.

Maven reads `pom.xml` and writes to `target/`. Gradle reads `build.gradle.kts` and writes to `build/`. Gradle declares dependencies as `implementation("group:artifact:version")`. Both tools ship a wrapper (`./mvnw`, `./gradlew`). The wrapper downloads the tool version pinned in the repo. So a new machine builds the same way as CI. A tool's README may run `./gradlew shadowJar`, then `java -jar build/libs/compare-tool.jar`. `shadowJar` packs all dependencies into one runnable jar.

> [!KEY] Key idea
>
> Both build tools use the same source layout. The wrapper pins the tool version, so a new machine builds like CI.

### Virtual threads on Java 21

Java 21 made virtual threads final (JEP 444). A platform thread maps to an operating system thread. It is expensive to create, so servers limit how many they run. A virtual thread is a cheap object. The JVM runs it on a small pool of carrier threads. When a virtual thread waits for I/O, the JVM removes it from its carrier. Then the carrier runs another virtual thread. The code stays in a plain blocking style.

```mermaid
flowchart LR
  A["Virtual thread blocks on I/O"] --> B["JVM unmounts it"]
  B --> C["Carrier runs another virtual thread"]
```

*A blocked virtual thread frees its carrier. So other work keeps running on it.*

Two limits matter when you read code. First, blocking on a Netty event-loop thread still blocks that loop. A chat service that waits for AI replies on that loop will miss PONGs. The fix was asynchronous outbound calls on virtual threads. Second, on Java 21 a `synchronized` block pins the carrier thread while it waits. Java 24 removed most of this (JEP 491). `ReentrantLock` avoids the problem on 21.

> [!ANALOGY] Think of it like
>
> A waiter takes an order and then serves other tables while the kitchen cooks. The analogy breaks down. A waiter who stops moving still holds the tray for one table. A pinned carrier thread is out of the pool until its block ends.

> [!INTERVIEW] In the interview
>
> You may be asked why a blocking call on a Netty event loop is a problem, even on a virtual thread platform. A strong answer names the stalled loop. It names the fix, which is moving the call to a virtual thread. It also names the pinning limit on Java 21.

> [!KEY] Key idea
>
> A virtual thread frees its carrier while it waits for I/O. But a blocking call on a Netty event loop still stops that loop.

### CompletableFuture

`CompletableFuture<T>` is Java's Promise. `supplyAsync` is like `new Promise`. `thenApply` is like `.then`. `exceptionally` is like `.catch`. `allOf(a, b)` is like `Promise.all`. The key difference is `join()`. It blocks the calling thread until the future completes. `await` in TypeScript yields instead. Calling `join()` on a Netty event-loop thread blocks that loop. Exceptions from `join()` arrive wrapped in `CompletionException`. That exception is unchecked.

> [!KEY] Key idea
>
> `join()` blocks the calling thread. `await` yields. Never call `join()` on an event-loop thread.

## Architecture

```mermaid
flowchart LR
  A["POST /messages controller"] --> B["Transaction: message and outbox rows"]
  B --> C["PostgreSQL"]
  D["Scheduler fixedDelay 10 s"] --> C
  D --> E["KafkaTemplate send"]
  E --> F["Kafka messages-topic"]
  F --> G["Listener group_id"]
  G --> H["Redis setIfAbsent dedup"]
```

- The controller writes the business row and the outbox row in one `@Transactional` method. So both commit, or neither does.
- The scheduler runs in another thread and transaction. It sends each outbox row to Kafka. Then it deletes the row. The Kafka send is not part of the controller's transaction.
- The listener checks for duplicates. It uses a SHA-256 hash of the payload, stored in Redis. This runs only when `demo.consumerIdempotency` is true.
- A crash after the send and before the delete sends the row again on the next run. The consumer must handle that.

## Code walkthrough

### 1. Transactional controller (Java)

Imports are left out.

```java
@RestController
public class MessageController {

    @Autowired
    private MessageRepository messageRepository;
    @Autowired
    private OutboxRepository outboxRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/messages")
    @Transactional
    public String createMessage(@RequestBody String content) throws JsonProcessingException {
        Message message = new Message();
        message.setContent(content);
        messageRepository.save(message);

        Outbox outbox = new Outbox();
        outbox.setEventType("MessageCreated");
        outbox.setPayload(objectMapper.writeValueAsString(message));
        outboxRepository.save(outbox);

        return "Message saved and event created";
    }
}
```

Both `save` calls share one transaction. `writeValueAsString` throws the checked `JsonProcessingException`. Spring commits on checked exceptions by default. So a serialization failure would keep the message row without its outbox row, unless `rollbackFor` is set.

TypeScript version with `pg`:

```ts
app.post('/messages', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'INSERT INTO message (content) VALUES ($1) RETURNING id, content',
      [req.body],
    );
    await client.query(
      'INSERT INTO outbox (event_type, payload) VALUES ($1, $2)',
      ['MessageCreated', JSON.stringify(rows[0])],
    );
    await client.query('COMMIT');
    res.send('Message saved and event created');
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).send('failed');
  } finally {
    client.release();
  }
});
```

The table names are guesses. The Java entity uses Spring's default naming. That maps classes to lowercase table names. Read the entity to confirm the table name in a real project.

### 2. Scheduled relay (Java)

```java
@Service
public class EventPublisherService {

    @Autowired
    private OutboxRepository outboxRepository;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Autowired
    private EventProcessingService eventProcessingService;

    @Scheduled(fixedDelay = 10000)
    public void publishEvents() {
        List<Outbox> events = outboxRepository.findAll();
        List<Long> eventIdsForDeletion = new ArrayList<>();

        CompletableFuture<?>[] futures = events.stream().map(event ->
                kafkaTemplate.send("messages-topic", event.getPayload()).thenApply(sendResult -> {
                    synchronized (eventIdsForDeletion) {
                        eventIdsForDeletion.add(event.getId());
                    }
                    return null;
                }).exceptionally(throwable -> {
                    System.out.println("Error sending event to Kafka: " + throwable.getMessage());
                    return null;
                })
        ).toArray(CompletableFuture[]::new);

        CompletableFuture.allOf(futures).join();
        eventProcessingService.deleteProcessedEvents(eventIdsForDeletion);
    }
}
```

Reading notes:

- `fixedDelay = 10000` waits 10 seconds after the previous run ends. `fixedRate` starts the next run 10 seconds after the previous start. So runs could overlap.
- `findAll()` loads every outbox row. Production code needs a limit and an order. For example, `findTop500ByOrderByIdAsc()`.
- The `thenApply` callback records a successful send. The `exceptionally` callback swallows the error and returns null. So the row stays in the table and is sent again on the next run. This is the correct at-least-once behaviour.
- `allOf(futures).join()` blocks the scheduler thread until every send finishes. Then the rows are deleted. The `synchronized` block is needed because the callbacks run on Kafka client threads.
- `eventProcessingService` is not shown here. The delete happens there. Its transaction boundary decides what a crash can lose.

TypeScript version with `kafkajs`. This version adds the limit and ordering that the Java version lacks. It runs as a loop, so one run never overlaps the next. That is like `fixedDelay`.

```ts
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function relayOnce(): Promise<void> {
  const { rows } = await pool.query(
    'SELECT id, payload FROM outbox ORDER BY id LIMIT 500',
  );
  const sentIds: number[] = [];
  await Promise.all(
    rows.map(async (row) => {
      try {
        await producer.send({
          topic: 'messages-topic',
          messages: [{ key: String(row.id), value: row.payload }],
        });
        sentIds.push(row.id);
      } catch (err) {
        console.error('send failed', row.id, err);
      }
    }),
  );
  if (sentIds.length > 0) {
    await pool.query('DELETE FROM outbox WHERE id = ANY($1::bigint[])', [sentIds]);
  }
}

async function relayLoop(): Promise<void> {
  for (;;) {
    await relayOnce();
    await sleep(10_000);
  }
}
```

Between the send and the delete there is a crash window. The next run sends the same row again. Consumers must deduplicate.

### 3. Listener with Redis dedup (Java)

```java
@Component
@Profile("prod")
public class MessageListener {

    @Value("${demo.consumerIdempotency:false}")
    private boolean consumerIdempotencyEnabled;

    @Autowired
    private RedisService redisService;

    @KafkaListener(topics = "messages-topic", groupId = "group_id")
    public void listen(String message) {
        String messageId = generateHash(message);
        if (!consumerIdempotencyEnabled || redisService.checkAndSet(messageId)) {
            logger.info("Received message in group 'group_id': {}", message);
        } else {
            logger.info("Duplicate message ignored: {}", message);
        }
    }
}
```

```java
@Service
public class RedisService {

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    public boolean checkAndSet(String key) {
        Boolean isPresent = redisTemplate.opsForValue().setIfAbsent(key, "exists");
        return Boolean.TRUE.equals(isPresent);
    }
}
```

Read carefully:

- `@Profile("prod")` means the listener exists only when the `prod` profile is active. The properties file sets `spring.profiles.active=prod`.
- `demo.consumerIdempotency` defaults to `false`. With the default, every message is processed. The duplicate check is skipped.
- `setIfAbsent` returns true only when the key was created. A true result means first delivery.
- The key has no TTL. So the Redis keyspace grows without limit. Production code should set an expiry. It must be longer than the longest redelivery window.
- The key is a hash of the payload, not an event id. Two different events with the same payload count as duplicates.

TypeScript version with `ioredis`. The `SET ... NX PX` form creates the key with a TTL in one command.

```ts
const DEDUP_TTL_MS = 24 * 60 * 60 * 1000;

async function firstDelivery(redis: Redis, eventId: string): Promise<boolean> {
  const ok = await redis.set(`dedup:${eventId}`, '1', 'PX', DEDUP_TTL_MS, 'NX');
  return ok === 'OK';
}
```

The key is the event id, not a payload hash. The Java code should do the same.

### 4. Self-invocation trap (Java)

```java
@Service
public class OutboxService {

    @Scheduled(fixedDelay = 10000)
    public void relay() {
        saveOutbox(new Outbox());
    }

    @Transactional
    public void saveOutbox(Outbox outbox) {
        outboxRepository.save(outbox);
    }
}
```

`relay()` calls `saveOutbox` on `this`. The call skips the proxy. So no transaction starts for `saveOutbox`. The repository's `save` runs in its own short transaction. The surrounding logic is not atomic. The fix is to move `saveOutbox` into a separate bean and inject it:

```java
@Service
public class OutboxWriter {
    @Transactional
    public void write(Outbox outbox) {
        outboxRepository.save(outbox);
    }
}

@Service
public class OutboxService {
    private final OutboxWriter writer;

    public OutboxService(OutboxWriter writer) {
        this.writer = writer;
    }

    @Scheduled(fixedDelay = 10000)
    public void relay() {
        writer.write(new Outbox());
    }
}
```

Now the call from `OutboxService` goes through the proxy of `OutboxWriter`. The transaction starts. TypeScript has no direct equivalent, because the language does not proxy methods. The closest idea is a wrapper function applied only to exported functions. An internal call to an unwrapped function skips the wrapper in the same way.

### 5. Virtual threads, runnable on Java 21

```java
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class VirtualThreadDemo {
    public static void main(String[] args) throws Exception {
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<String>> futures = new ArrayList<>();
            for (int i = 0; i < 10_000; i++) {
                int id = i;
                futures.add(executor.submit(() -> {
                    Thread.sleep(100);
                    return "job-" + id;
                }));
            }
            int done = 0;
            for (Future<String> f : futures) {
                f.get();
                done++;
            }
            System.out.println("completed " + done);
        }
    }
}
```

`newVirtualThreadPerTaskExecutor()` starts one virtual thread per task. The executor can be closed (Java 19). When the `try` block ends, it waits for all of them. `Thread.sleep(100)` blocks the virtual thread, not a carrier thread. This demo does not measure timing.

## Practical implementation

This is the reading task for `lab-cdc`. It needs Java 21, and a local PostgreSQL, Kafka and Redis.

1. Create a small Spring Boot outbox app in a scratch folder from the code walkthrough: a controller, a scheduled relay, a Kafka listener and two entities. Expected result: you can list the classes, the annotations on each, and the topic and group names.
2. Write a table with one row per annotated method. Columns: annotation, what it does, which thread runs it, and what happens on a `RuntimeException`. Expected result: at least 8 rows, including the `@Transactional` controller and the `@KafkaListener`.
3. Start PostgreSQL, Kafka and Redis locally. Point `application.properties` at them. Start the app with the `prod` profile. Expected result: no bean wiring errors.
4. Send one message with `POST /messages`. Expected result: one row in the message table and one row in the outbox table, within the request. Within 10 seconds, the outbox row is gone and the listener logs `Received message`.
5. Set `demo.consumerIdempotency=true`, restart, and send the same body twice. Expected result: the second log line is `Duplicate message ignored`.
6. Run the virtual thread demo above on Java 21. Expected result: `completed 10000`. Paste the table, the log lines and this output into your notes. Name the one line you would change first before production, and why.

## Common mistakes

- Calling a `@Transactional` method from inside the same class. The proxy is skipped and no transaction starts. Move the method to another bean, or use `TransactionTemplate`.
- Assuming a checked exception rolls back. It does not by default, so the work commits. Declare `rollbackFor = Exception.class` on methods that throw checked exceptions.
- Treating the database commit and the Kafka send as one atomic step. They are two systems. One can succeed while the other fails. Write an outbox row in the same transaction, and publish it afterwards. Consumers deduplicate.
- Calling `join()` or `get()` on a Netty event-loop thread. The loop stops serving other connections. Move the blocking call to a virtual thread or an executor.
- Using `double` for money. Rounding errors build up. Use `BigDecimal` with an explicit scale, or integer minor units.
- Calling `findAll()` on an unbounded outbox table. Memory use and lock time grow with the backlog. Read in batches with `ORDER BY id LIMIT n`.

## What you can skip

- **Spring internals** (bean post-processors, the full proxy generation path). Reading `@Transactional` and `@KafkaListener` at the level in this lesson is enough for interview questions about behaviour.
- **JVM tuning** (heap sizing, garbage collector flags, JIT details). These affect operations, not the code you read in a data platform interview.

## References

- [JEP 444: Virtual Threads](https://openjdk.org/jeps/444)
- [JEP 395: Records](https://openjdk.org/jeps/395)
- [JEP 491: Synchronize Virtual Threads without Pinning](https://openjdk.org/jeps/491)
- [Spring Framework reference](https://docs.spring.io/spring-framework/reference/)
- [Spring Kafka reference](https://docs.spring.io/spring-kafka/reference/)
- [Gradle user guide](https://docs.gradle.org/current/userguide/userguide.html)
