> [!SUMMARY] In 60 seconds
>
> - Every Redis call needs a time limit, a retry limit, and a plan for when Redis is slow or down.
> - Failover can lose writes that Redis already confirmed. The client's slot map is wrong until it updates.
> - Set a command timeout below the request limit. A 60-second default holds a thread for a minute.
> - Retry only errors that can clear, and only safe commands. Use full jitter and a total deadline.
> - Skip duplicate events with event ids and a TTL. Treat Pub/Sub as live delivery, not saved delivery.

## Overview

Redis is in the request path of most services that need low latency. This includes sessions, rate limits, caches, locks and dedup keys. When a Redis cluster fails over, the client sees a short burst of errors, timeouts and wrong routing. The application either handles that or shows the failure to the user. This lesson explains what a client sees during failover. It explains why each client timeout exists. It shows how to retry without a thundering herd, and which cache and messaging patterns fit.

The main example is a Java Redis client, Lettuce, set up to survive a cluster failover. The numbers are example configuration values, not measurements. This lesson uses them as a worked example of the reasoning. They are not benchmarks.

By the end you can:
- Explain what a client sees during failover
- Explain each Lettuce option in the example and the failure it targets

## Engineering context

A deposit service stores account limits in Redis. A primary node fails. For 5 to 20 seconds, some keys go to the dead node. If the client waits 60 seconds per command, each request thread stays blocked. The thread pool fills up, and healthy routes stop serving. If the client retries every 50 milliseconds, all replicas and clients hit the new primary at once. Both failures come from client settings, not from Redis itself.

The same reasoning applies to a push-notification service. That service uses Redis keys to skip duplicate events. It also applies to a chat backend. That backend uses Redis Pub/Sub to reach the right pod. For every Redis call, ask the same question. How long is one attempt allowed to take? How many attempts are allowed? What happens to the caller when Redis is slow or down?

## Technical deep dive

### Redis data types

Redis stores values by key. Each value has a type. The type decides which commands work on it.

| Type | Typical use | Example command |
|---|---|---|
| String | Cache value, counter, lock token | `SET key value NX PX 5000` |
| Hash | Object with fields | `HSET account:1 limit 5000` |
| List | Queue or recent items | `LPUSH`, `BRPOP` |
| Set | Unique members | `SADD`, `SISMEMBER` |
| Sorted set | Ranked items, time-ordered index | `ZADD`, `ZRANGEBYSCORE` |
| Stream | Append-only log with consumer groups | `XADD`, `XREADGROUP`, `XACK` |
| HyperLogLog | Approximate unique counts | `PFADD`, `PFCOUNT` |
| Bitmap | Per-id flags | `SETBIT`, `BITCOUNT` |

Commands are atomic on one key. Multi-key commands are atomic only when all keys are in one hash slot in a cluster. This rule shapes how you name keys in clustered Redis.

> [!ANALOGY] Think of it like
>
> A Redis key works like a drawer with a label. The label, which is the type, decides which tools work on what is inside. The comparison breaks down here. A drawer cannot answer questions about its contents. A sorted set can return a range of members by score.

A multi-key write fails across slots. The same write works with a shared hash tag:

```text
$ redis-cli -c MSET account:1:balance 900 account:2:balance 120
(error) CROSSSLOT Keys in request don't hash to the same slot
$ redis-cli -c MSET '{acct-1}:balance' 900 '{acct-1}:limit' 5000
OK
```

### Cluster slots and failover

Redis Cluster splits the keyspace into 16384 hash slots. A key goes to a slot. The slot is the CRC16 of the key, modulo 16384. Hash tags control placement. In `user:{42}:limits` and `user:{42}:sessions`, only the text inside the braces is hashed. So both keys go to one slot. Each primary owns a range of slots. Each primary can have replicas.

A client keeps a map from slots to nodes. Two redirects keep that map up to date:

- `MOVED slot host:port` means the slot now lives on another node. The client updates its map and retries there.
- `ASK` means a slot is being moved, and this one key is temporarily on another node. The client sends `ASKING` and then the command. It does not update the map.

Failover works like this. Nodes share status over the cluster bus. When a primary cannot be reached for longer than `cluster-node-timeout`, other primaries mark it as possibly failed. When most primaries agree, a replica of that primary asks for an election and is promoted. The new primary takes over the old node's slots. When the old primary comes back, it becomes a replica.

Three effects matter for clients:

1. Replication is asynchronous. A write confirmed by the old primary may not reach the replica before the failover. That write is lost. `WAIT` can shrink this window. It does not make replication synchronous.
2. During detection and election, commands to the dead node fail. The client sees connection errors or timeouts for about the detection time plus the election time.
3. After promotion, the client's slot map is wrong until it updates. Until then, it keeps sending commands to the dead node. Or it gets `MOVED` and must follow it.

> [!KEY] Key idea
>
> Replication is asynchronous. So a confirmed write can vanish during failover, and the client's slot map lags until it updates.

A Lettuce node filter can remove nodes flagged `FAIL`, `EVENTUAL_FAIL`, `HANDSHAKE` and `NOADDR` from the topology view. This stops new connections to nodes the cluster already knows are unhealthy.

A client follows a redirect after a slot moves to another node:

```text
client -> node A   GET user:42
node A -> client   MOVED 6918 10.0.0.12:6379
client -> node B   GET user:42
node B -> client   "alice"
```

```mermaid
sequenceDiagram
  participant C as "Client"
  participant A as "Node A"
  participant B as "Node B"
  C->>A: "GET user:42"
  A-->>C: "MOVED 6918 to node B"
  C->>B: "GET user:42"
  B-->>C: "alice"
```

*The client follows MOVED once, then uses node B for the slot.*

### Client timeouts

Each client timeout protects a different resource. Here is an example set of values, and the failure each one targets:

| Setting (example) | Value | What it bounds | Failure it targets |
|---|---|---|---|
| Connect timeout | 500 ms | One TCP connect attempt | Connection attempts to a dead address use up the request limit |
| Command timeout (GET, SET) | 1000 ms | One command from send to reply | A stuck primary holds an application thread |
| Command timeout (meta: CLUSTER, KEYS, INFO, CLIENT, CONFIG) | 3000 ms | One admin command | Admin commands are slower and should not fail on normal delay |
| Keep-alive | idle 15 s, interval 5 s, count 3 | Probes on an idle socket | Dead idle sockets are found |
| TCP user timeout | 30 s | Unconfirmed data on an active socket | Active sockets with lost packets are closed |
| Periodic topology refresh | 30 s | Age of the slot map | The slot map drifts when no redirect happens |
| Library default command timeout | 60 s | One command | Too long for a request thread |

The two socket settings should match. Keep-alive detection takes about idle + interval × count. That is 15 + 5 × 3 = 30 s. This matches the 30 s TCP user timeout. If the TCP user timeout is shorter, it takes over failure detection for active sockets. Then the keep-alive settings stop mattering for those sockets.

Each timeout comes from one idea. A request thread has a limit on time. A timeout means the call is no longer worth waiting for. Without one, a single stuck command can hold a thread for the whole library default. Then the thread pool runs out. Set the command timeout below the user-facing request limit. Then decide what to do after the timeout. Fall back to the database, return a reduced response, or fail fast.

> [!KEY] Key idea
>
> A timeout means you stop waiting. It must be shorter than the request limit, so the thread pool stays safe.

These settings affect each other. The node filter, the dynamic refresh sources and the DNS behaviour all change which node a command reaches. Match the timeouts to the cluster size and the expected failover time. Then test with a real failover.

A Lettuce cluster client with a 500 ms connect timeout and a 1000 ms command timeout:

```java
RedisURI uri = RedisURI.create("redis://cache.internal:6379");
ClusterClientOptions options = ClusterClientOptions.builder()
    .socketOptions(SocketOptions.builder()
        .connectTimeout(Duration.ofMillis(500))
        .build())
    .timeoutOptions(TimeoutOptions.builder()
        .fixedTimeout(Duration.ofMillis(1000))
        .build())
    .build();
RedisClusterClient client = RedisClusterClient.create(uri);
client.setOptions(options);
```

### Retries with full jitter

Retries add load during an incident. If every client retries after the same fixed delay, the retries arrive together. They overload the new primary.

> [!ANALOGY] Think of it like
>
> Fixed-delay retries work like a school bell that rings for every class at once. Then every hallway floods together. Full jitter spreads the ringing over a window. The comparison breaks down here. A bell cannot stop a client from retrying forever. A deadline can.

The AWS full-jitter formula picks the sleep at random, between zero and an exponential cap:

```
sleep = random_between(0, min(cap, base * 2^attempt))
```

In the example configuration, Lettuce's `Delay.fullJitter(lower, upper, base, unit)` takes a lower bound, an upper bound and a base unit: `Delay.fullJitter(Duration.ofMillis(100), Duration.ofSeconds(10), 100, TimeUnit.MILLISECONDS)`. This is not necessarily Lettuce's exact formula. Read Lettuce's source before you quote its exact behaviour. The formula above is the reference model.

Rules for using the formula:

- Retry only errors that are likely to clear. These are connection reset, timeout, `MOVED` after a failover, and cluster-down. Do not retry a command that failed with a wrong-type or syntax error.
- Retry only safe commands. These are idempotent commands, or commands with an idempotency key. `INCR` retried after an unclear timeout may count twice.
- Limit the total time, not only the attempts. Three attempts at 1 s each, plus backoff, can go past the request timeout.

```mermaid
flowchart TD
  S["Command fails"] --> R{"Retryable error?"}
  R -->|"No"| F["Fail at once"]
  R -->|"Yes"| D{"Deadline left?"}
  D -->|"No"| X["Return last error"]
  D -->|"Yes"| W["Sleep full jitter delay"]
  W --> T["Retry command"]
```

*Every retry passes two checks: the error type and the time left.*

> [!KEY] Key idea
>
> Full jitter spreads retries over a window. A total deadline limits the wait. So retries do not flood the server, and they do not hang forever.

### Circuit breakers

A circuit breaker wraps a call to a dependency and counts failures. It has three states:

- **Closed**: calls pass through. Failures are counted in a window.
- **Open**: calls fail at once without touching the dependency. This lasts for a cool-down period.
- **Half-open**: a few trial calls pass. A success closes the breaker. A failure opens it again.

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: "Failures reach threshold"
  Open --> HalfOpen: "Cool-down passes"
  HalfOpen --> Closed: "Trial succeeds"
  HalfOpen --> Open: "Trial fails"
```

*The breaker moves between three states. Only a trial call can close it again.*

> [!ANALOGY] Think of it like
>
> A circuit breaker in a house cuts power when a wire overheats. This stops more damage to the wiring. It resets after a pause. If the fault is still there, it trips again. The comparison breaks down here. A house breaker does not change how it works based on fallback capacity.

The breaker stops a slow dependency from using up threads. It also gives the dependency time to recover. It does not replace timeouts. A breaker counts failures. It needs each call to finish or time out before it can count anything. Martin Fowler's description is the stable reference: [CircuitBreaker (Martin Fowler)](https://martinfowler.com/bliki/CircuitBreaker.html).

For a Redis cache, the breaker's fallback is usually the database. That database must have enough capacity. Otherwise the breaker only moves the outage to the database.

> [!WARNING] Watch out
>
> A breaker around a call with no timeout never sees a failure. Put the timeout inside the operation the breaker wraps.

A cache outage behind an open breaker, with reads falling back to PostgreSQL:

```text
t=00:00  GET timeouts reach the threshold, breaker opens
t=00:00  database reads per second: 40 -> 1100 (fallback path)
t=00:30  reset timeout passes, one GET probe succeeds, breaker closes
t=00:30  database reads per second: 1100 -> 40
```

### Cache patterns

**Cache-aside**: the application reads the cache first. On a miss, it reads the database. Then it writes the cache with a TTL and returns the value. On a write, the application updates the database and deletes the cache key. Deleting the key, not updating it, avoids saving a stale value. A racing read may have computed that stale value earlier.

> [!KEY] Key idea
>
> On write, delete the cache key. The next read fills it again from the database.

**TTL with jitter**: set the expiry as a base time plus a random offset. Then keys written together do not expire together.

**Cache stampede**: when a hot key expires, many requests miss at once. They all hit the database. Three fixes:

- Single flight: one request rebuilds the value, and the others wait. In Redis, a lock with `SET lock:key token NX PX 3000` does this across processes.
- Probabilistic early refresh: refresh the value before its TTL ends. The chance of refresh rises as expiry gets close.
- Stale-while-revalidate: serve the old value. One request refreshes it in the background.

**Write-through and write-behind**: write to the cache and the database together. Or write to the cache and save to the database later. Write-behind can lose writes on failure. Most application caches use cache-aside.

```mermaid
flowchart LR
  R["Read request"] --> C{"Key in cache?"}
  C -->|"Yes"| H["Return cached value"]
  C -->|"No"| D["Load from database"]
  D --> W["Write with jittered TTL"]
  W --> V["Return value"]
```

*A miss loads from the database once. Then it fills the cache for later reads.*

A cache-aside read with a jittered TTL, using Lettuce's synchronous commands:

```java
public String read(String id) {
    String cached = redis.sync().get("account:" + id);
    if (cached != null) {
        return cached;
    }
    String value = database.load(id);
    redis.sync().set("account:" + id, value, SetArgs.Builder.px(ttlWithJitter()));
    return value;
}
```

### Dedup keys and TTL

Dedup with Redis uses `SET key value NX PX ttl`. The first writer gets OK. Later writers get nothing. Two rules apply:

- The key is the event id. It is not a hash of the payload. A hash merges two different events that have the same content. It also makes the key depend on the order of serialisation.
- The TTL must be longer than the longest redelivery window. After expiry, a late duplicate is processed again. So the window must cover the consumer's retry and rebalance time.

A common proof-of-concept mistake is `setIfAbsent` with no TTL. The keyspace grows forever. Add an expiry and use the event id as the key.

> [!KEY] Key idea
>
> Dedup on the event id. Use a TTL longer than the redelivery window. A late duplicate after expiry is processed again.

> [!INTERVIEW] In the interview
>
> If asked how to stop duplicate processing, answer with one atomic `SET NX PX` on the event id. Add a TTL that covers redelivery. Mention that a replayed message after expiry gets processed again.

A dedup check on the event id with a seven-day expiry, using Lettuce:

```java
String key = "dedup:" + event.id();
String result = redis.sync().set(key, "1", SetArgs.Builder.nx().px(Duration.ofDays(7)));
if (!"OK".equals(result)) {
    return;
}
handle(event);
```

### Pub/Sub vs Streams vs Kafka

| Property | Redis Pub/Sub | Redis Streams | Kafka |
|---|---|---|---|
| Delivery | Sent to current subscribers only | Saved entries, consumer groups with acknowledgements | Saved log, consumer groups with committed offsets |
| Offline subscriber | Misses messages | Reads the backlog from its position | Reads the backlog from its offset |
| Replay | No | Yes, by id, within retention | Yes, by offset, within retention |
| Ordering | Per channel, as sent | Per stream | Per partition |
| Scale | One Redis keyspace | One Redis keyspace or cluster slot | Partitions across brokers |
| Typical use | Live fan-out to connected pods | Work queues in small systems | Durable event bus for many services |

Pub/Sub fits sending to clients that are connected now. For durable delivery, pair it with a store that keeps the messages. Then let clients resume from a cursor. A chat backend can use this pattern. Kafka keeps the durable events. Redis routes each message to the pod that holds the connection. A cursor lets clients resume.

> [!WARNING] Watch out
>
> Pub/Sub sends only to subscribers connected at the moment of publish. An offline pod misses the message. Only a durable store can hold it for later.

A chat room stream read by one pod through a consumer group, then acknowledged:

```text
$ redis-cli XADD chat:room-7 * from alice text "hi"
1766397600123-0
$ redis-cli XREADGROUP GROUP pods pod-3 COUNT 10 STREAMS chat:room-7 ">"
(delivers 1766397600123-0 to pod-3)
$ redis-cli XACK chat:room-7 pods 1766397600123-0
(integer) 1
```

## Architecture

```mermaid
flowchart LR
  A["Application thread"] --> B["Lettuce cluster client"]
  B --> C["Primary A"]
  C -. "fails" .-> D["Replica of A promoted"]
  B --> E["Topology view"]
  E -->|"periodic and adaptive refresh"| D
  B -->|"MOVED after failover"| D
  A --> F["Fallback to database"]
```

- The application thread calls the client and has a time limit. The command timeout caps how long it waits.
- When Primary A fails, a replica is promoted. Commands to A fail or time out until the client updates its view.
- Periodic refresh (every 30 s in the example) and adaptive refresh update the view. Adaptive refresh runs on `MOVED` or reconnect failures. It has a rate limit to avoid storms.
- A failed call falls back to the database, if the fallback has capacity. Without that capacity, the breaker only moves the outage.
- Nodes marked as failed are filtered out before any connection opens.

## Code walkthrough

### 1. Lettuce configuration (Java)

This configuration is shortened to the important parts: the topology, socket and timeout options. The full wiring is not shown.

```java
ClusterTopologyRefreshOptions topologyRefreshOptions = ClusterTopologyRefreshOptions.builder()
    .enableAllAdaptiveRefreshTriggers()
    .enablePeriodicRefresh(Duration.ofSeconds(30))
    .dynamicRefreshSources(true)
    .build();

SocketOptions socketOptions = SocketOptions.builder()
    .connectTimeout(Duration.ofMillis(500))
    .keepAlive(SocketOptions.KeepAliveOptions.builder()
            .enable()
            .idle(Duration.ofSeconds(15))
            .interval(Duration.ofSeconds(5))
            .count(3)
            .build())
    .tcpUserTimeout(SocketOptions.TcpUserTimeoutOptions.builder()
            .enable()
            .tcpUserTimeout(Duration.ofSeconds(30))
            .build())
    .build();

ClusterClientOptions clusterClientOptions = ClusterClientOptions.builder()
    .topologyRefreshOptions(topologyRefreshOptions)
    .socketOptions(socketOptions)
    .nodeFilter(this::isHealthyNode)
    .validateClusterNodeMembership(false)
    .build();
```

Reading notes:

- `enableAllAdaptiveRefreshTriggers()` refreshes the view on `MOVED`, on `ASK` and on reconnect failures. Without it, the view waits for the 30-second periodic refresh.
- `dynamicRefreshSources(true)` lets the client ask any found node for topology. It does not only ask the seed nodes. This costs more in very large clusters.
- `validateClusterNodeMembership(false)` turns off strict membership checks. These checks would fail during the short unclear state of a failover.

TypeScript with `ioredis`. The cluster client takes the same kinds of settings. `ioredis` does not expose TCP_USER_TIMEOUT. So that setting works only in Java in this example. Note this gap for production.

```ts
import Redis, { Cluster } from 'ioredis';

const cluster = new Redis.Cluster(
  [{ host: 'redis-node-1', port: 6379 }, { host: 'redis-node-2', port: 6379 }],
  {
    clusterRetryStrategy: (times) => Math.min(100 * 2 ** times, 2000),
    scaleReads: 'slave',
    redisOptions: {
      connectTimeout: 500,
      commandTimeout: 1000,
      keepAlive: 15_000,
    },
    slotsRefreshTimeout: 2000,
  },
);

export function getLimit(cluster: Cluster, userId: string): Promise<string | null> {
  return cluster.get(`limits:${userId}`);
}
```

`commandTimeout` limits each command. `connectTimeout` limits each connect. `keepAlive` sets the TCP keep-alive delay for the socket. It does not set the probe count or the interval. To get the same guarantees as Lettuce, run the failover test below. Do not trust the option names alone.

### 2. Full-jitter retry (TypeScript)

```ts
export function fullJitterDelay(
  attempt: number,
  baseMs = 100,
  capMs = 10_000,
  random: () => number = Math.random,
): number {
  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.floor(random() * ceiling);
}

const RETRYABLE = new Set(['ECONNRESET', 'ETIMEDOUT', 'ECONNREFUSED', 'ClusterAllFailedError']);

export async function withRetry<T>(
  op: () => Promise<T>,
  maxAttempts = 5,
  deadlineMs = 3_000,
): Promise<T> {
  const started = Date.now();
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await op();
    } catch (err) {
      lastError = err;
      const code = (err as NodeJS.ErrnoException).code ?? (err as Error).name;
      if (!RETRYABLE.has(code)) throw err;
      const wait = fullJitterDelay(attempt);
      if (Date.now() - started + wait > deadlineMs) break;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw lastError;
}
```

Key lines:

- `fullJitterDelay` picks a value at random, from zero up to the capped exponential ceiling. In tests, pass a fixed `random` to get the same delays every time.
- The retryable set is an allow-list. Anything not in it fails at once.
- The deadline check stops the loop when the next sleep would go past the total budget. This limit matters more than the attempt count.
- The formula has no lower bound. Lettuce's configuration uses a 100 ms lower bound, which is a different choice. Both prevent a tight loop. Only the explicit lower bound prevents very short sleeps.

### 3. Circuit breaker around a cache (TypeScript)

```ts
type State = 'closed' | 'open' | 'half-open';

export class Breaker {
  private state: State = 'closed';
  private failures = 0;
  private openedAt = 0;

  constructor(
    private readonly threshold = 5,
    private readonly coolDownMs = 10_000,
  ) {}

  async run<T>(op: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.openedAt < this.coolDownMs) return fallback();
      this.state = 'half-open';
    }
    try {
      const value = await op();
      this.failures = 0;
      this.state = 'closed';
      return value;
    } catch {
      this.failures += 1;
      if (this.state === 'half-open' || this.failures >= this.threshold) {
        this.state = 'open';
        this.openedAt = Date.now();
      }
      return fallback();
    }
  }
}
```

The breaker counts failures in a row. It does not count a rate over a window. A production breaker should count over a window. It should also limit the number of half-open trial calls. This version shows the state machine only. The `op` must have its own timeout. Otherwise a hung call never fails, and the breaker never opens.

### 4. Cache-aside with stampede lock (TypeScript)

```ts
import { randomUUID } from 'node:crypto';

export async function getLimitCached(
  redis: Redis,
  userId: string,
  load: () => Promise<number>,
): Promise<number> {
  const key = `limits:${userId}`;
  const hit = await redis.get(key);
  if (hit !== null) return Number(hit);

  const lockKey = `${key}:lock`;
  const token = randomUUID();
  const locked = await redis.set(lockKey, token, 'PX', 3_000, 'NX');

  if (locked === 'OK') {
    try {
      const value = await load();
      const ttl = 300_000 + Math.floor(Math.random() * 60_000);
      await redis.set(key, String(value), 'PX', ttl);
      return value;
    } finally {
      await redis.eval(
        "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end return 0",
        1,
        lockKey,
        token,
      );
    }
  }

  await new Promise((r) => setTimeout(r, 50));
  const retry = await redis.get(key);
  return retry !== null ? Number(retry) : load();
}
```

Key lines:

- `SET NX PX` takes the lock with an expiry. So a crashed holder does not block forever.
- The lock release is a Lua script. It deletes the lock only if the token matches. Without the token check, a slow holder whose lock has expired can delete the lock of the next holder.
- The TTL has jitter. So keys written in the same minute do not expire together.
- A waiter sleeps a short time, then reads again. If it still misses, it loads from the source. This is a stampede risk again if the lock holder is slow. So the lock TTL must be longer than the load time.

## Practical implementation

This is a local lab, not a production drill. It needs Docker and Node.js.

1. Start a three-primary Redis Cluster locally. Use the Redis Cluster documentation, or a single Redis with `redis-cli` for the retry exercise. Expected result: `redis-cli cluster info` reports `cluster_state:ok` for the cluster case.
2. Implement `fullJitterDelay`. Print 10 delays for attempts 0 to 4, with a fixed random seed. Expected result: every delay is at most the cap. Attempt 4 can go above 1600 ms.
3. Wrap a `GET` in `withRetry` with `maxAttempts=5` and `deadlineMs=3000`. Stop the Redis server during a loop of 100 calls. Expected result: calls fail after the deadline, not after five full sleeps. No single sleep goes over 10 s.
4. Add a dedup write with `SET key 1 PX 86400000 NX` for the event id. Send the same id twice. Expected result: the first returns `OK`, and the second returns `null`.
5. Change the key from a payload hash to an event id in the Java listener from the Java lesson. Expected result: a note at unit level. Two different events with the same payload now make two keys.
6. Failover check: with a replicated cluster, kill the primary for one slot range. Time how long the client takes to serve the first successful GET. Expected result: a number in seconds, recorded with the cluster settings.
7. Paste the delays from step 2, the call timings from step 3, the two `SET` replies from step 4, and the failover time from step 6. Name the one timeout you would change first for your app, and say why.

## Common mistakes

- Setting no command timeout, or using the library default of 60 seconds. A stuck call holds a thread for a minute. Set a timeout below the request limit, and decide what happens on timeout.
- Retrying every failure. A wrong-type error will never succeed, and retries add load. Use an allow-list of retryable errors.
- Retrying at a fixed interval. All clients retry together and hit the new primary at once. Use full jitter.
- Retrying commands that are not safe to repeat after an unclear timeout. `INCR` may count twice. Use idempotency keys, or check the state first.
- Using a payload hash as the dedup key. Two events with the same content collide, and the keyspace grows. Use the event id and a TTL.
- Caching with no TTL jitter. Keys written together expire together, and they hit the database at once. Add a random offset.
- Assuming a circuit breaker protects a call with no limit. A call without a timeout never fails, so the breaker never opens. Put the timeout inside the breaker's operation.
- Treating Pub/Sub as saved delivery. Offline subscribers miss messages. Use Streams or Kafka for durability, and a cursor for resume.

## What you can skip

- **Redis data-structure internals** (ziplist and listpack encodings, skiplist code, RDB and AOF formats). The interview questions here are about client behaviour and failure. They are not about the server's memory layout.
- **Lettuce and Netty internals** (event-loop wiring, epoll transport details). Know which option targets which failure, and read the configuration. Skip the code paths.
- **Redis module internals** (RedisJSON, RediSearch). Client resilience does not depend on them.

## References

- [Redis documentation](https://redis.io/docs/latest/)
- [Redis Cluster specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)
- [Redis Pub/Sub](https://redis.io/docs/latest/develop/pubsub/)
- [Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/)
- [Redis SET command](https://redis.io/docs/latest/commands/set/)
- [Lettuce reference](https://lettuce.io/)
- [ioredis documentation](https://github.com/redis/ioredis)
- [AWS Architecture Blog: Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [Martin Fowler: CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
