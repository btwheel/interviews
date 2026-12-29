> [!SUMMARY] In 60 seconds
>
> - A remote call can fail after the server did the work. The caller sees a timeout and does not know the outcome.
> - Give each call the time left before its parent's deadline. A deadline is the latest time a call may finish. Keep all attempts inside that deadline.
> - Retry only transient (temporary) failures. Use full jitter (a random wait) and a cap. Retry at one layer only, or use a retry budget (a limit on extra retries).
> - A circuit breaker fails fast when a dependency is down. It lets one probe (a test call) through to check recovery.
> - Bulkheads and bounded queues (queues with a maximum size) stop one slow dependency from using every resource.
> - Name the guarantee you have. Say what consistency each operation needs, and where deduplication (removing repeated work) happens.

## Overview

A distributed call can fail in ways a local function never does. The remote side may be slow. It may have handled the request and lost the reply. Or it may be healthy while the network between you is not.

This lesson covers the failure-handling tools used in streaming and backend services. These tools are timeout budgets, retries with full jitter, circuit breakers, bulkheads, backpressure, and basic consistency. Consensus protocols (algorithms that make many servers agree on one value) are out of scope.

The patterns in this lesson decide what your service does in these cases. They decide how long it waits. They decide how often it retries. They decide when it stops calling a failing dependency. A dependency is another service that your code calls. They also decide how the service slows producers when it cannot keep up.

By the end you can:

- Set a timeout budget for a call chain
- Explain retry storms and full jitter
- Explain circuit breaker states
- Explain backpressure in a consumer

## Engineering context

A payments or investment app calls many services for one user action. A trade confirmation may touch a risk check, a pricing service, a ledger write, and a notification. Each hop has its own latency and failure rate. A hop is one call from one service to another.

Suppose every hop waits 30 seconds and retries three times. One slow pricing node can then hold a request thread for minutes. A thread is a worker that handles one request. The slow node can also use up the caller's connection pool, a set of open connections kept for reuse. The caller then looks down to its own callers.

Three failure modes matter most:

- **Slow is worse than dead.** A dead dependency fails fast. A slow one holds resources until a timeout fires. Resources run out first.
- **Partial failure.** The write may have been saved (committed) while the reply was lost. The caller sees a timeout. It cannot know the outcome. Retrying a non-idempotent operation can double a deposit or a withdrawal. A non-idempotent operation gives a different result each time it runs.
- **Correlated retries.** Clients that fail together also retry together. When a dependency recovers, they all retry at the same moment. The dependency falls over again.

The goal is simple. Waiting must have a limit. Retries must have a limit. A service must reject calls fast when a dependency is clearly unhealthy. A platform team uses these same rules for three kinds of code. These are consumers that call external APIs, services that read from Redis, and gateways in front of LLM providers. Redis is a fast in-memory data store. An LLM gateway is a server that sends requests to AI language model providers.

## Technical deep dive

### Fallacies and partial failure

The classic fallacies of distributed computing are false beliefs. Each one leads to a real bug.

| Fallacy | What breaks |
|---|---|
| The network is reliable | A request succeeds on the server and the reply is lost |
| Latency is zero | A 2 ms call becomes 900 ms under load, and the total of all hops grows |
| Bandwidth is infinite | A large response fills a link, and every call slows down |
| The network is secure | Mutual TLS and auth failures appear as generic timeouts |
| Topology does not change | A failover changes the primary (the main server), but cached DNS still sends traffic to the old one |
| There is one administrator | Config drift (settings that slowly differ between regions) changes timeouts silently |
| Transport cost is zero | Serialization (turning data into bytes) and connection setup take most of the time in small calls |
| The network is homogeneous | Different MTUs (maximum packet sizes) and TLS versions behave differently |

Partial failure is the core idea. A caller sees one of three outcomes. The outcomes are success, a clear failure (for example a 400 from the server), or an unknown result (a timeout). An unknown result is the hard case. The caller has three choices. It can make the operation idempotent. It can ask for the outcome. Or it can accept the uncertainty and fix the data later, which is called reconciling.

```mermaid
flowchart LR
  A["Caller sends request"] --> B{"Outcome"}
  B -->|"success"| C["Done"]
  B -->|"definite failure"| D["Fix request or report error"]
  B -->|"timeout"| E["Unknown outcome"]
  E --> F["Query by key or reconcile later"]
```

*A timeout does not show whether the operation happened.*

The same transfer call can end in three ways. The last line queries the unknown one to resolve it. The key is an ID that the client makes for one request:

```text
POST /transfers  key=7d3a  -> 201 Created              success
POST /transfers  key=7d3b  -> 400 Bad Request          definite failure
POST /transfers  key=7d3c  -> timeout after 2000 ms    unknown
GET  /transfers?key=7d3c   -> 201 Created, settled     outcome resolved
```

> [!KEY] Key idea
>
> Partial failure is the hard case. Prevent an unknown outcome with an idempotent key. Or check it with a query. Or fix it later by reconciling.

### Timeouts: connect, read, and total

One timeout value hides three different waits:

- **Connect timeout.** The time to open a TCP and TLS connection. TCP and TLS are the rules for opening a secure network link. A short value, hundreds of milliseconds inside a data centre, fails fast on a dead host.
- **Read or response timeout.** The time from sending the request to getting the first byte back. Slow servers show up here.
- **Total or deadline.** The clock time for the whole operation. It includes retries and the waits between them. Wall-clock means real elapsed time.

A timeout budget starts at the edge. The edge is the first service that gets the user request. If the user request has 800 ms, each downstream call gets the time that is left. It does not get a new fixed value. A downstream call is a call to a service further along the chain. Deadline propagation sends the exact end time in a header or metadata field. The gRPC deadline is one example. This way a service deep in the chain can stop work that the caller already gave up on. A child call must never have a timeout longer than the time left in its parent's budget. A child call is a call made inside another call.

> [!ANALOGY] Think of it like
>
> Think of a day of errands with one closing time. Each stop gets only the minutes left before the shop closes. A late stop makes the next one shorter. The analogy breaks here. A shop keeps working after you leave. A deadline can tell a downstream service to stop.

A common rule: the timeouts of all hops and retries must add up to less than the caller's deadline. A per-hop timeout is the timeout for one call. If a caller gives three attempts of 400 ms each, with a 1000 ms deadline, the third attempt is cut short. This is by design. That cut must be the behaviour you want.

A Java HTTP client, with a short connect timeout and a total budget for each request:

```java
HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofMillis(300))
    .build();

HttpRequest request = HttpRequest.newBuilder(URI.create("https://inventory.internal/stock/sku-42"))
    .timeout(Duration.ofMillis(800))
    .GET()
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
```

> [!KEY] Key idea
>
> Give each call the time left in its parent's budget. Keep all attempts inside the caller's deadline.

### Retries, backoff, and full jitter

A retry is safe in only two cases. The operation is idempotent. Or the server removes repeats using a key (dedupes it). Retry only errors that can succeed on a later attempt. Examples are connection resets (the link was cut), 503, 429 with a delay, and timeouts on idempotent calls. A 429 means too many requests. A 503 means the service is unavailable. Do not retry 400, 401, 403, 404 or validation errors.

Exponential backoff doubles the wait after each failure. Jitter adds randomness to the wait. Without jitter, every client that failed at time T retries at T plus the same delay. So the retries arrive in waves. The AWS full-jitter formula picks a random wait across the whole interval:

```
sleep = random_between(0, min(cap, base * 2^attempt))
```

Full jitter spreads the load. Equal jitter and decorrelated jitter are other options. They give similar results. Lettuce's reconnect delay uses the same full-jitter idea, between 100 ms and 10 s.

**Retry storms.** Each layer that retries adds to the load. A layer is one part of the call chain. Three layers with three attempts each send up to 27 requests for one user action. A dependency at 50 % capacity then gets 27 times the normal load.

> [!WARNING] Watch out
>
> Every layer that retries adds load to the dependency below it. A new retry layer can turn a small outage into a big load spike. This happens even when each retry looks safe on its own.

Two rules limit this problem:

- Retry at one layer only. Or set a retry budget for each layer. A retry budget limits retries to a share of normal traffic. For example, 10 % of requests in the last minute.
- Make the total deadline short. Retries must not last longer than the user will wait.

> [!KEY] Key idea
>
> Retry only transient (temporary) failures. Use full jitter and a cap. Retry at one layer only, or within a retry budget.

### Circuit breakers

A circuit breaker stops calls to a dependency that keeps failing. The caller fails fast, and the dependency gets room to recover. A breaker has three states:

| State | Behaviour | Leaves when |
|---|---|---|
| Closed | Calls pass through. Failures are counted | Consecutive failures (failures in a row) reach the threshold (limit), then it opens |
| Open | Calls fail at once, without touching the dependency | The reset timeout (wait time) passes, then it becomes half-open |
| Half-open | A few probe calls (test calls) pass | A probe succeeds (closed) or fails (open again) |

> [!ANALOGY] Think of it like
>
> Think of the fuse box in a house. When one appliance keeps tripping the circuit, the breaker cuts the power. This stops the wiring from overheating. The breaker is reset after the fault is fixed. The analogy breaks here. A house breaker does not test with one appliance before it restores power. The half-open state sends one probe first.

Key design points:

- The failure threshold counts failures. It counts them in a time window, or as consecutive failures in a row. Consecutive is simpler. The code below uses it.
- The reset timeout must be longer than the time the dependency needs to recover. It should also have jitter, so many breakers do not probe at the same time.
- Half-open should allow one probe. Many probes at once would bring back the load the breaker should stop.
- Count only failures that the dependency caused. A 404 (not found) is not a reason to open.

Where to place it: wrap the whole retried call. Then one user operation counts as one failure. Or wrap each attempt. That reacts faster, but it counts more failures. State which one you chose.

A breaker over an inventory call opens after three consecutive failures. It sends a probe after 30 seconds:

```text
t=00:00  closed      call fails (1 of 3 consecutive)
t=00:01  closed      call fails (2 of 3 consecutive)
t=00:02  closed -> open     third consecutive failure
t=00:02  open        calls fail immediately, inventory is not contacted
t=00:32  open -> half-open  reset timeout of 30 s has passed
t=00:32  half-open   one probe call, succeeds
t=00:32  half-open -> closed
```

> [!KEY] Key idea
>
> A breaker stops calls to a failing dependency. Then it lets one probe through to test if the dependency has recovered.

### Bulkheads

A bulkhead keeps resources separate. One slow dependency then cannot use all of them. A bulkhead is a wall between parts of a ship. Common forms:

- A separate connection pool or thread pool for each dependency.
- A semaphore (a counter of free slots) that limits calls to one downstream service at the same time.
- Separate Kafka consumer groups (sets of message readers) or Kubernetes deployments (sets of running copies) for critical work and bulk work.

Without bulkheads, a stuck dependency fills the shared pool. Then calls to healthy dependencies wait in line behind it. Bulkheads and circuit breakers work together. The bulkhead limits the damage. The breaker stops the calls.

> [!ANALOGY] Think of it like
>
> Think of the watertight compartments in a ship. A leak fills only one room, so the ship stays afloat. The analogy breaks here. A ship's compartments are fixed when it is built. A service's limits must be tuned from load data.

```mermaid
flowchart LR
  A["Incoming requests"] --> B["Payments pool"]
  A --> C["Inventory pool"]
  A --> D["Pricing pool"]
  B --> E["Payments service"]
  C --> F["Inventory service"]
  D --> G["Pricing service"]
```

*A slow payments service fills only its own pool.*

A semaphore that limits payment calls to ten at a time. It fails fast when all slots stay full:

```java
Semaphore paymentSlots = new Semaphore(10);
if (!paymentSlots.tryAcquire(50, TimeUnit.MILLISECONDS)) {
    throw new IllegalStateException("payments bulkhead full");
}
try {
    return payments.charge(request);
} finally {
    paymentSlots.release();
}
```

> [!KEY] Key idea
>
> Give each dependency its own limit. One slow dependency then cannot take every resource the service has.

### Backpressure

Backpressure is how a slow consumer tells a fast producer to slow down. A producer sends work. A consumer handles it. Without backpressure, queues grow until memory or disk runs out. Latency (the wait time) then grows without limit.

```mermaid
flowchart LR
  A["Producer"] --> B["Bounded queue"]
  B --> C["Consumer"]
  C -->|"downstream slow"| D["Pause partitions"]
  D -->|"downstream ready"| C
  B -->|"queue full"| E["Reject or shed load"]
```

*The queue has a fixed size. So a slow consumer pushes back, and the backlog does not grow.*

> [!ANALOGY] Think of it like
>
> Think of a checkout line in a shop. When the cashier is slow, the line grows toward the door. Staff then stop letting people in. The analogy breaks here. A line of people is easy to see. A consumer backlog stays hidden. Someone must watch consumer lag, which is how far behind the consumer is.

Mechanisms that do this:

- **Bounded queues.** A queue with a fixed size either blocks the producer or rejects new work. Rejecting is often better. The caller can retry later, or shed load. Shedding load means dropping some work on purpose.
- **Kafka consumer pause and resume.** A consumer polls (asks for) messages only when it can process more. A partition is one ordered part of a Kafka topic. In kafkajs (a Node.js Kafka library), call `consumer.pause` with the topic partitions when a downstream is slow. Call `consumer.resume` when it recovers. Kafka itself does not push data. So the consumer sets the pace through its poll loop (its repeated request for messages), and through `max.poll.records` in the Java client.
- **Rate limits and load shedding.** Reject extra requests with 429 or 503. Do not queue them.

In the Java client, a paused partition still needs poll calls within `max.poll.interval.ms`. If not, the consumer leaves the group. Then a rebalance starts. A rebalance moves partitions to other consumers. Keep pauses short. Or resume before that limit.

A Java consumer pauses its partitions while a downstream is busy. It keeps polling, so it stays in the group:

```java
consumer.pause(consumer.assignment());
while (!downstream.ready()) {
    consumer.poll(Duration.ZERO);
    Thread.sleep(100);
}
consumer.resume(consumer.paused());
```

> [!KEY] Key idea
>
> A consumer that cannot keep up must slow the producer or shed load. It must not let the queue grow without limit.

### Idempotency keys

An idempotency key is an ID that the client makes. The server stores it with the result. A side effect is a change the call makes, such as moving money. When a retry comes, the server returns the stored result. It does not repeat the side effect. This makes a retry of a non-idempotent call, such as a transfer, safe. Store the key with a unique constraint (a rule that no two rows can share the same value). Do this in the same transaction as the write. A transaction is a group of changes that all succeed or all fail. The full topic, including the outbox pattern and consumer dedupe, is in the delivery-semantics node.

> [!WARNING] Watch out
>
> Retrying a transfer without a key can move the money twice. A lost reply tells the caller nothing. The caller does not know if the first attempt was saved.

A transfer insert and its idempotency key, saved in one transaction:

```sql
BEGIN;
INSERT INTO idempotency_keys (key, response)
VALUES ('7d3a', '{"status":"created","transfer_id":"t-1042"}')
ON CONFLICT (key) DO NOTHING;
INSERT INTO transfers (id, from_account, to_account, amount)
VALUES ('t-1042', 'acct-1', 'acct-2', 50);
COMMIT;
```

> [!KEY] Key idea
>
> A key stored with a unique constraint, in the same transaction as the write, makes a retry return the first result.

### Consistency models

- **Strong consistency.** Every read sees the latest saved write. This costs latency (wait time). It also costs availability during partitions. A partition is a network break between servers.
- **Eventual consistency.** Copies of the data (replicas) become the same if writes stop. Reads may be old for a while.
- **Read-your-writes.** A client always sees its own writes. Other clients may still see older data. This is often done by sending that client's reads to the primary for a short time. Or it is done by passing a version token, a number that marks the data version. This matters for a user who sends money and then sees the old balance.
- **Monotonic reads.** After a client sees a value, it never sees an older one. A sticky replica (one copy that the session always uses) gives this.

Read-your-writes with a version token. One account is written by client A and read by two clients:

```text
client A  write balance=900          -> primary, version 17
client A  read, token=17             -> replica at version 16 is skipped, primary answers 900
client B  read, no token             -> replica at version 16 answers 1000 (stale, allowed)
```

> [!KEY] Key idea
>
> Choose the consistency level for each operation. A balance display can be old. A withdrawal cannot.

### Ordering and causality

Kafka has no global order across partitions. Kafka orders records only inside one partition. A record is one message in Kafka. Put records that must stay in order, such as events for one account, on the same key. Then they land in one partition. Order across partitions needs timestamps or sequence numbers. The reader must also handle gaps, which are missing numbers. Causality means a reply comes after the message it answers. Put the cause ID in the event. Do not rely on arrival order.

An event that names the event it answers, so a reader can order it without arrival time:

```json
{
  "eventId": "e-2001",
  "causedBy": "e-2000",
  "type": "PaymentSettled",
  "accountId": "acct-1",
  "occurredAt": "2026-12-22T10:00:03Z"
}
```

> [!KEY] Key idea
>
> Kafka orders records only inside a partition. Events that must stay in order share one key. Order across partitions needs a sequence number or a timestamp.

### CAP and PACELC, in practice

CAP says that during a network partition, a system must choose between consistency and availability. Availability means the system still answers. In practice, you choose for each operation. A balance read can return a slightly old value. A withdrawal must not. PACELC adds one point. Without a partition, you still trade latency for consistency. Most design answers need two sentences. Say which operation needs strong consistency. Say what the system does during the partition. It can reject calls, queue them, or serve old data with a flag.

> [!INTERVIEW] In the interview
>
> Expect a question on how a system acts during a partition. A strong answer names one operation, not the whole system. For example: a balance read may be old, but a withdrawal is rejected when unsure. It also mentions the latency trade-off that PACELC adds when there is no partition.

The choice for each operation during one partition. Write it down before the design review:

```text
operation        during partition            choice
balance read     serve last value, flag it   availability (stale allowed)
withdrawal       reject when unsure          consistency
transfer status queue and retry              consistency, bounded wait
```

> [!KEY] Key idea
>
> Decide for each operation what happens during a partition. Serve old data with a flag, or reject the call.

### Operational signals

Track these for each dependency: p50 and p99 latency, the timeout rate, the retry rate, circuit state changes, bulkhead rejections, and consumer lag. p50 is the typical wait. p99 is the wait that 99 % of calls beat. A rising retry rate with flat errors means a dependency is slowing down. A circuit that flaps (switches open and closed again and again) means the reset timeout is too short. Or the threshold is too low.

A dashboard reading for one dependency during a slowdown. Each signal points to a different cause:

```text
p99 latency     dependency=inventory   1.8 s, was 120 ms
timeout rate    dependency=inventory   0.4 %, flat
retry rate      dependency=inventory   210 per s, was 40 per s
circuit state   dependency=inventory   9 open/closed flips in 10 min
```

> [!KEY] Key idea
>
> Read the signals together. Rising retries with flat errors mean a dependency is slowing. Flapping breakers mean the settings are wrong.

## Architecture

The circuit breaker is a small state machine. A state machine is a set of states with rules for moving between them. Calls pass through it. The current state decides if they reach the dependency.

```mermaid
flowchart LR
  C["Closed: calls pass, failures counted"] -->|"failures reach threshold"| O["Open: calls fail fast"]
  O -->|"reset timeout elapsed"| H["Half-open: one probe allowed"]
  H -->|"probe succeeds"| C
  H -->|"probe fails"| O
```

A retried call with timeouts for each attempt and for the total looks like this:

```mermaid
sequenceDiagram
  participant Caller
  participant Retry as Retry helper
  participant Svc as Downstream service
  Caller->>Retry: call with 800 ms total deadline
  Retry->>Svc: attempt 1 with 200 ms timeout
  Note over Svc: no answer within the timeout
  Svc-->>Retry: timeout
  Retry->>Retry: wait full-jitter delay
  Retry->>Svc: attempt 2 with 200 ms timeout
  Svc-->>Retry: 200 OK
  Retry-->>Caller: success inside the deadline
```

- The circuit breaker sits in front of the retry helper. So an open circuit rejects the call before any attempt starts.
- Each attempt has its own timeout. The total deadline limits the sum. It is checked before each wait.
- The wait between attempts is random. This spreads retries from many clients.
- A probe in half-open is the only call that reaches the dependency while it is open.
- If the total deadline expires, the caller gets an error. No more attempts start, even if attempts remain.

## Code walkthrough

The first block is a retry helper. A helper is a small function that other code uses. It uses AbortController signals (stop switches) for the per-attempt timeout and for the total deadline. It needs Node 20.3 or later for `AbortSignal.any`.

```ts
export interface RetryPolicy {
  maxAttempts: number;
  baseMs: number;
  capMs: number;
  attemptTimeoutMs: number;
  totalDeadlineMs: number;
  isRetryable: (err: unknown) => boolean;
}

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

export function fullJitterDelay(
  retryIndex: number,
  baseMs: number,
  capMs: number,
  random: () => number = Math.random,
): number {
  const ceiling = Math.min(capMs, baseMs * 2 ** retryIndex);
  return Math.floor(random() * ceiling);
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export async function withRetry<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  policy: RetryPolicy,
): Promise<T> {
  const deadline = AbortSignal.timeout(policy.totalDeadlineMs);
  const startedAt = Date.now();

  for (let attempt = 0; ; attempt++) {
    const attemptSignal = AbortSignal.any([
      deadline,
      AbortSignal.timeout(policy.attemptTimeoutMs),
    ]);
    try {
      return await operation(attemptSignal);
    } catch (err) {
      const isLast = attempt + 1 >= policy.maxAttempts;
      if (isLast || deadline.aborted || !policy.isRetryable(err)) throw err;

      const wait = fullJitterDelay(attempt, policy.baseMs, policy.capMs);
      const remaining = policy.totalDeadlineMs - (Date.now() - startedAt);
      if (wait >= remaining) throw err;
      await sleep(wait, deadline);
    }
  }
}
```

Key lines:

- `fullJitterDelay` uses the AWS formula. `retryIndex` starts at 0. So the first retry waits between 0 and `baseMs`. The cap stops the ceiling from growing without limit.
- `AbortSignal.any([deadline, attemptTimeout])` joins the two limits. The operation gets one signal. It stops when either limit fires. Pass that signal to `fetch(url, { signal })`, or to any API that accepts a signal.
- `deadline.aborted` is checked before a retry. An attempt that failed because the whole budget ran out must not be retried.
- `wait >= remaining` stops the loop when the planned sleep is longer than the time left. Without this check, the helper sleeps past the deadline. Then it fails anyway.
- `isRetryable` keeps the rule with the caller. Retrying a 400 wastes the budget, and it cannot succeed.

An example, with a fetch call and a policy for this call:

```ts
const quote = await withRetry(
  (signal) =>
    fetch('https://pricing.internal/v1/quotes/XYZ', { signal }).then((res) => {
      if (!res.ok) throw new HttpError(res.status);
      return res.json();
    }),
  {
    maxAttempts: 3,
    baseMs: 50,
    capMs: 400,
    attemptTimeoutMs: 200,
    totalDeadlineMs: 800,
    isRetryable: (err) =>
      err instanceof HttpError ? err.status >= 500 || err.status === 429 : true,
  },
);
```

Key lines:

- The 200 ms attempt timeout and the 800 ms total leave room for three attempts and their waits. All of it fits in the budget the user sees.
- `isRetryable` returns true for network errors and timeouts (the `else` branch). For HTTP errors, it returns true only for 5xx and 429. A 400 from pricing fails at once.

The second block is a minimal circuit breaker. It has closed, open and half-open states. It has a consecutive failure threshold and a reset timeout. In half-open, it allows one probe at a time.

```ts
export class CircuitOpenError extends Error {
  constructor() {
    super('circuit open');
    this.name = 'CircuitOpenError';
  }
}

type BreakerState = 'closed' | 'open' | 'half-open';

export class CircuitBreaker {
  private state: BreakerState = 'closed';
  private consecutiveFailures = 0;
  private openedAt = 0;
  private probeInFlight = false;
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly now: () => number;

  constructor(opts: { failureThreshold: number; resetTimeoutMs: number; now?: () => number }) {
    this.failureThreshold = opts.failureThreshold;
    this.resetTimeoutMs = opts.resetTimeoutMs;
    this.now = opts.now ?? Date.now;
  }

  async exec<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (this.now() - this.openedAt < this.resetTimeoutMs) throw new CircuitOpenError();
      this.state = 'half-open';
    }
    if (this.state === 'half-open') {
      if (this.probeInFlight) throw new CircuitOpenError();
      this.probeInFlight = true;
    }
    try {
      const result = await fn();
      this.state = 'closed';
      this.consecutiveFailures = 0;
      this.probeInFlight = false;
      return result;
    } catch (err) {
      this.probeInFlight = false;
      this.consecutiveFailures += 1;
      if (this.state === 'half-open' || this.consecutiveFailures >= this.failureThreshold) {
        this.state = 'open';
        this.openedAt = this.now();
        this.consecutiveFailures = 0;
      }
      throw err;
    }
  }
}
```

Key lines:

- Open rejects calls at once with `CircuitOpenError`. The dependency gets no traffic during the reset window. That is the point of the breaker.
- The change from open to half-open happens on the first call after the reset timeout. The `probeInFlight` flag lets exactly one call through. Other callers at the same time get `CircuitOpenError` until the probe ends.
- A probe success closes the circuit and clears the counter. A probe failure opens it again and restarts the reset timer.
- The `now` option lets a test use a fake clock. By default, the code uses the real clock.
- Known limit: a call that started while the circuit was closed may finish after the state changed. Its late result still updates the state. Production breakers track generations (a number for each period of state) to ignore stale results.

Usage: wrap the retried operation. Then one user operation counts as one failure.

```ts
const pricingBreaker = new CircuitBreaker({ failureThreshold: 5, resetTimeoutMs: 10_000 });

export function getQuote(symbol: string) {
  return pricingBreaker.exec(() =>
    withRetry((signal) => fetchQuote(symbol, signal), retryPolicy),
  );
}
```

Key lines: create the breaker once per dependency, not per request. Otherwise it never collects failures. A `CircuitOpenError` should map to a fast fallback that the user can see. An example is a cached quote with a timestamp. It should not map to a generic 500 error.

## Practical implementation

Build the helpers. Then prove how they behave against a fake dependency (a test stand-in for a real service). Do this in a scratch directory, not in the production codebase.

1. Create a small Node 20+ project with TypeScript. Put `withRetry`, `fullJitterDelay` and `CircuitBreaker` in one file.
2. Write two fake dependencies. The first fails with a 503 for the first three calls, then it succeeds. The second sleeps 500 ms on every call. Use `setTimeout` for the sleep.
3. Call `fullJitterDelay` 1000 times for each `retryIndex` from 0 to 4, with `baseMs` 50 and `capMs` 400. Print the minimum and maximum for each index. Expected: the maximum for index 0 is below 50. No value is above 400.
4. Run `withRetry` against the first fake, with `maxAttempts` 5. Expected: success on the fourth attempt. Log one line per attempt.
5. Run `withRetry` against the slow fake, with `attemptTimeoutMs` 200 and `totalDeadlineMs` 600. Expected: the call rejects with a timeout reason at or before 600 ms. No fourth attempt starts.
6. Wrap the slow fake in a `CircuitBreaker`, with threshold 3 and reset 2000 ms. Call it 5 times in a row. Expected: calls 1 to 3 time out. Calls 4 and 5 fail at once with `CircuitOpenError`. Wait 2 s, then call once. Expected: one probe reaches the dependency. The state returns to closed if the fake is healthy.

Paste this expected result: the console log for steps 4 to 6. It shows the attempt number, the delay used, and the breaker state after each call.

## Common mistakes

- **Retrying everything.** Retrying a 400 or a validation error wastes the budget. Instead, retry only transient (temporary) failures. Make the list clear in `isRetryable`.
- **Fixed backoff with no jitter.** Every client retries at the same moment, and the dependency fails again. Instead, use full jitter with a cap.
- **Retries at every layer.** Three layers with three attempts send 27 requests for one user action. Instead, retry at one layer, or use a retry budget.
- **A timeout longer than the parent budget.** A child call with a 5 s timeout inside an 800 ms request keeps work running after the user has left. Instead, pass the remaining deadline down.
- **Retrying a non-idempotent write without a key.** A lost reply on a transfer can lead to a second transfer. Instead, send an idempotency key. Store it with a unique constraint.
- **A shared breaker per request.** A breaker created inside the handler never collects failures. Instead, create it once per dependency, at module or service scope.
- **Unbounded queues between services.** The queue grows until memory runs out. Latency grows with it. Instead, bound the queue, reject work when it is full, and pause the consumer.
- **Treating "exactly-once" as a feature.** A pipeline with retries is at-least-once, unless every consumer is idempotent. Instead, name the guarantee you have. Say where dedupe happens.

## What you can skip

- **Raft and Paxos details.** Raft and Paxos are consensus algorithms. Leader election (picking the main server) and log replication (copying the change log) are not needed here. An application team only needs the trade-off. A quorum system (one that needs a majority of servers to agree) stays consistent during a partition only if a majority is up.
- **CRDTs.** These are data types that merge without conflicts. They help with collaborative editing and some multi-region data. Most data platform interviews do not require them.
- **Vector clocks.** Timestamps and sequence numbers cover the causality needed for interviews. Vector clocks are a deeper topic in the same area.

## References

Official and reference documentation:

- [AWS Architecture Blog: Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [Martin Fowler: CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html)
- [gRPC keepalive guide](https://grpc.io/docs/guides/keepalive/)
- [MDN: AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal)
- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [kafkajs documentation](https://kafka.js.org/)
