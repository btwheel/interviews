## The idea in one minute

A queue decouples the moment work is requested from the moment it is done. The producer writes a message and moves on, and a consumer handles it later, perhaps after a retry or a scale-up. That buys resilience and smooths load. It also introduces a promise the code must keep: every message is handled, possibly more than once, possibly out of order, and the system must stay correct under all three.

Two shapes are common. A work queue, such as a task queue on RabbitMQ or SQS, hands each message to one consumer and deletes it on acknowledgement. A log, such as a Kafka topic, keeps an ordered sequence in partitions, and each consumer group tracks its own position. A log can be replayed, and a queue usually cannot.

## How it works

Most brokers deliver at least once. A consumer receives a message, does its work, and then acknowledges. If the consumer crashes after the work but before the acknowledgement, the broker redelivers. So the consumer must be idempotent: handling the same message twice must leave the same result as handling it once.

```python
def handle_payment_event(conn, event: dict) -> None:
    with conn.transaction():
        inserted = conn.execute(
            "INSERT INTO processed_events (event_id) VALUES (%s) ON CONFLICT DO NOTHING",
            (event["id"],),
        ).rowcount
        if inserted == 0:
            return
        apply_payment(conn, event["payload"])
```

The marker row and the effect commit together. A redelivery finds the marker and does nothing. Without the same transaction, a crash between the two steps leaves a marker for work that never happened, or work with no marker.

Publishing an event after a database change has a classic gap, the dual write. The code commits the order and then publishes `OrderPaid`. If the process dies between the two, the order is paid and no one hears about it. The transactional outbox closes the gap: the event row is written in the same transaction as the change, and a relay publishes unpublished rows afterwards.

```text
BEGIN
  UPDATE orders SET status = 'paid' WHERE id = $1;
  INSERT INTO outbox (id, aggregate_id, type, payload) VALUES (...);
COMMIT
relay: select unpublished rows (FOR UPDATE SKIP LOCKED), publish, mark published
```

## Choices and trade-offs

| Choice | What it costs | Choose it when |
| --- | --- | --- |
| Work queue | No replay, and order is not guaranteed | Tasks are independent and each runs once in effect |
| Log with partitions | Ordering only within a partition, and partition count is hard to change | You need replay, several independent consumers, and ordering per key |
| Outbox with a relay | An extra table, and events arrive after a short delay | A database change must reliably produce an event |
| Change data capture | Operating a connector and its schema | You want events from the database log without polling |
| Retry with backoff | Slower completion for failing messages | Failures are transient, such as a timeout |
| Dead-letter queue | Someone must review and redrive messages | A message will never succeed without a change |

## Where it breaks

- **Duplicate side effects.** Symptom: a customer receives the receipt twice. Cause: at-least-once redelivery reaches a non-idempotent handler. Fix: a processed-events marker in the same transaction as the effect.
- **A poison message blocks a partition.** Symptom: consumer lag grows on one partition while others are fine. Cause: one message always fails, and the consumer retries it forever in order. Fix: retry a fixed number of times, move it to a dead-letter queue, alert on it, and redrive after the fix.
- **A retry storm.** Symptom: a dependency recovers, then falls over again under the retry load. Cause: every consumer retries on the same schedule. Fix: exponential backoff with random jitter and a cap.
- **Out-of-order updates.** Symptom: an `OrderUpdated` event is applied before `OrderCreated`, and the update fails or is lost. Fix: send events for one entity to one partition by key, and include a version so a stale event is ignored.
- **Unbounded lag.** Symptom: consumers fall hours behind and users see old state. Cause: producers outpace consumers and nothing slows them. Fix: monitor lag per group, scale consumers up to the partition count, and apply backpressure at the producer when lag passes a limit.

## What AI gets wrong here

- **It claims exactly-once delivery without conditions.** Catch it by asking which boundary is meant. Effects are exactly once only when a broker transaction or an idempotent sink is in place.
- **It publishes to the broker before the database commit.** Catch it by checking the order of commit and publish in the code, and by asking what happens if the process dies between them.
- **It retries with a fixed sleep.** Catch it by looking for jitter in the retry loop.
- **It adds partitions to fix ordering.** Catch it by remembering that a key maps to a partition by a hash of the partition count, so changing the count moves keys to new partitions.
- **It names a broker feature without checking the version.** Catch it in the broker's own documentation for the version you run.

## In the interview

Answer in about 75 seconds. Say whether the message is a task or an event, and who depends on it. State the delivery guarantee you get, then the idempotency that makes it safe. Name the ordering key. Describe the failure path: retries with jitter, a dead-letter queue, and the alert. If the event follows a database change, name the outbox.

A strong closing point: "The broker gives at-least-once delivery. My consumers make the effect idempotent, so the system behaves as if each event ran once."
