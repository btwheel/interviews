import type { Ticket } from '../types'

export const ticketsPart2: Ticket[] = [
  {
    id: 'tk-keyset-trades',
    kind: 'ticket',
    title: 'Add keyset pagination to the trade history endpoint',
    label: 'Fictional scenario for practice.',
    context: 'The trade history endpoint pages with LIMIT and OFFSET. Deep pages get slower as OFFSET grows, and a trade inserted during paging shifts rows, so a user sees a duplicate. Seek (keyset) pagination is the fix. This ticket applies it to a trades table.',
    requirements: [
      'Sort by created_at descending, then id descending, so every row has one position.',
      'The cursor is opaque to the client and carries the last created_at and id.',
      'Page size is 1 to 100, default 50. The response returns next_cursor, or null on the last page.',
      'Old clients that send offset keep working for one release, then the parameter is removed.',
    ],
    acceptance: [
      'EXPLAIN on a deep page shows an index scan with no Sort node.',
      'A trade inserted during paging appears once, and no row is skipped.',
      'The response shape matches the existing contract except for the new next_cursor field.',
    ],
    files: [
      {
        path: 'db/trades_index.sql',
        lang: 'sql',
        code: `CREATE INDEX CONCURRENTLY trades_user_created_idx
  ON trades (user_id, created_at DESC, id DESC);`,
      },
      {
        path: 'api/trades-page.ts',
        lang: 'ts',
        code: `import type { Pool } from 'pg'

type Cursor = { t: string; id: number }

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify(c)).toString('base64url')
}

export function decodeCursor(raw: string): Cursor {
  const c = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
  if (typeof c.t !== 'string' || typeof c.id !== 'number') throw new Error('invalid cursor')
  return c
}

export async function tradePage(pool: Pool, userId: string, limit: number, cursor?: string) {
  const size = Math.min(Math.max(limit, 1), 100)
  const params: unknown[] = [userId, size + 1]
  let where = ''
  if (cursor) {
    const c = decodeCursor(cursor)
    params.push(c.t, c.id)
    where = 'AND (created_at, id) < ($3, $4)'
  }
  const { rows } = await pool.query(
    'SELECT id, created_at, symbol, quantity, price_micros FROM trades WHERE user_id = $1 ' +
      where +
      ' ORDER BY created_at DESC, id DESC LIMIT $2',
    params,
  )
  const hasMore = rows.length > size
  const items = hasMore ? rows.slice(0, size) : rows
  const last = items[items.length - 1]
  return {
    items,
    next_cursor: hasMore && last ? encodeCursor({ t: new Date(last.created_at).toISOString(), id: Number(last.id) }) : null,
  }
}`,
      },
    ],
    steps: [
      {
        title: 'Measure the slow page',
        prompt: 'Show the cost of a deep OFFSET page on staging data before changing anything.',
        reference: `  EXPLAIN (ANALYZE, BUFFERS)
  SELECT id, created_at FROM trades
  WHERE user_id = 42
  ORDER BY created_at DESC, id DESC
  OFFSET 280000 LIMIT 50;

Save the plan and the execution time in the ticket. The database reads and discards 280000 rows before it returns 50, so the time grows with the offset.`,
      },
      {
        title: 'Add an index that matches the sort',
        prompt: 'Create an index on the filter column and the sort columns in the same order.',
        reference: `db/trades_index.sql builds the index without locking writes:

  psql -f db/trades_index.sql

The index column order must match ORDER BY: user_id first for the filter, then created_at and id in the same direction as the sort. Check with EXPLAIN that the planner uses trades_user_created_idx.`,
      },
      {
        title: 'Write the keyset query and the cursor',
        prompt: 'Replace OFFSET with a row comparison on the last seen created_at and id.',
        reference: `api/trades-page.ts builds the query. The comparison (created_at, id) < (last_created_at, last_id) matches the sort, so the index gives the next 50 rows directly. The cursor is base64url JSON, so clients cannot edit it into a different position without a decode error.

Check the deep page cost again:

  EXPLAIN (ANALYZE, BUFFERS)
  SELECT id, created_at FROM trades
  WHERE user_id = 42 AND (created_at, id) < ('2026-06-01T10:00:00Z', 990001)
  ORDER BY created_at DESC, id DESC LIMIT 51;

The plan should show an index scan with no Sort node and a cost that does not depend on depth.`,
      },
      {
        title: 'Keep the old contract for one release',
        prompt: 'Accept offset for old clients, return next_cursor for new ones, and plan the removal.',
        reference: `Keep the offset parameter for one release and map it to the old behavior. Add next_cursor to the response. Old clients ignore the new field. Log every request that still sends offset, grouped by client version, and remove the parameter only when that log is empty for two weeks.

Document the change in the API changelog with the old and new parameter names.`,
      },
      {
        title: 'Check paging while rows are inserted',
        prompt: 'Confirm that a trade inserted during paging appears exactly once and no row is skipped.',
        reference: `On staging, load one page, insert a new trade for the same user with a newer created_at, then load the next page with next_cursor. Count the ids across both pages. No id appears twice, and no id from the first snapshot is missing.

  INSERT INTO trades (user_id, created_at, symbol, quantity, price_micros)
  VALUES (42, now(), 'AAA', 1, 1000000);

A new row sorts above the cursor, so it does not shift the next page. That is the reason offset paging duplicates rows and keyset paging does not.`,
      },
    ],
    review: [
      'The sort order and the index column order are the same',
      'The cursor decode rejects malformed input with a client error, not a 500',
      'Page size is clamped on the server, not only in the client',
      'The offset path is marked for removal in code and in the changelog',
    ],
    deploy: [
      'Create the index with CONCURRENTLY outside a transaction',
      'Ship the endpoint behind a flag and compare p95 latency for one day',
      'Roll out to the web client after the API release, not before',
    ],
    monitoring: [
      'p95 latency of the trade history endpoint, split by page depth bucket',
      'Share of requests that still send offset',
      'Cursor decode errors per hour',
    ],
    roadmap: ['postgres-internals', 'sql-analytics'],
  },
  {
    id: 'tk-idempotent-consumer',
    kind: 'ticket',
    title: 'Make the order notification consumer idempotent',
    label: 'Fictional scenario for practice.',
    context: 'A notification consumer reads order events from Kafka and sends one push message per event. A rebalance or a restart can deliver an event twice, so a user gets two messages. A Redis hash is one way to dedup in the consumer. This ticket uses a PostgreSQL table written in the same transaction as the effect, so a crash cannot record the event without the effect or the other way round.',
    requirements: [
      'Each event id is applied once. The event id is the outbox row id, not the Kafka offset.',
      'The dedup row and the effect are written in one database transaction.',
      'Offsets are committed only after the transaction commits.',
      'An event that fails three times goes to a dead-letter topic and does not block the partition.',
    ],
    acceptance: [
      'Delivering the same event twice produces one notification row.',
      'A crash between the effect and the offset commit leads to a redelivery that is skipped, with no second effect.',
      'A poison event lands in the dead-letter topic with its original headers.',
    ],
    files: [
      {
        path: 'consumer/processed_events.sql',
        lang: 'sql',
        code: `CREATE SCHEMA IF NOT EXISTS consumer;

CREATE TABLE consumer.processed_events (
  event_id uuid NOT NULL,
  handler varchar(64) NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, handler)
);

CREATE INDEX processed_events_at_idx ON consumer.processed_events (processed_at);`,
      },
      {
        path: 'consumer/order-handler.ts',
        lang: 'ts',
        code: `import type { Pool } from 'pg'

export async function handleOrderEvent(
  pool: Pool,
  event: { eventId: string; orderId: string; amountMicros: number },
): Promise<'applied' | 'duplicate'> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const marked = await client.query(
      'INSERT INTO consumer.processed_events (event_id, handler) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING event_id',
      [event.eventId, 'order-notify'],
    )
    if (marked.rowCount === 0) {
      await client.query('COMMIT')
      return 'duplicate'
    }
    await client.query(
      'INSERT INTO consumer.notifications (order_id, amount_micros) VALUES ($1, $2)',
      [event.orderId, event.amountMicros],
    )
    await client.query('COMMIT')
    return 'applied'
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}`,
      },
    ],
    steps: [
      {
        title: 'Choose the dedup key',
        prompt: 'Pick the key that stays the same across redeliveries and across producers.',
        reference: `Use the outbox row id as the event id. Kafka offsets change when a topic is recreated or a consumer is moved, so they are not a safe key. The composite key (event_id, handler) lets one event feed two handlers without one blocking the other.

Check that the producer sends the id in a header or payload:

  kafka-console-consumer.sh --bootstrap-server broker:9092 --topic order.events \\
    --property print.headers=true --max-messages 1`,
      },
      {
        title: 'Create the dedup table',
        prompt: 'Add the table with a primary key that makes a second insert fail quietly.',
        reference: `consumer/processed_events.sql creates the table. The primary key makes ON CONFLICT DO NOTHING the duplicate check. No separate SELECT before the insert, so two consumers racing on the same event are still safe.

  psql -f consumer/processed_events.sql`,
      },
      {
        title: 'Apply the effect in the same transaction',
        prompt: 'Write the dedup row and the notification row in one transaction.',
        reference: `consumer/order-handler.ts does the work in one transaction. If the dedup insert returns no row, the event was applied before and the handler returns duplicate without writing the notification.

If the process dies after COMMIT but before the Kafka offset commit, the event is redelivered and the dedup insert returns no row. The effect happens once.`,
      },
      {
        title: 'Commit offsets after the database commit',
        prompt: 'Make sure an offset is never committed before the effect is stored.',
        reference: `Disable auto commit in the consumer. After handleOrderEvent returns applied or duplicate, commit that message offset:

  await consumer.commitOffsets([{ topic: 'order.events', partition, offset: String(Number(message.offset) + 1) }])

Offset + 1 is the next message to read. Committing the message offset itself re-reads it after a restart, which the dedup row handles, but it is one message more work than needed.`,
      },
      {
        title: 'Route poison events to a dead-letter topic',
        prompt: 'Retry three times, then send the event to a dead-letter topic and move on.',
        reference: `Retry with a short backoff, 200 ms, 1 s, 5 s. After the third failure, produce the original value and headers to order.events.dlq, add the error text in a header, then commit the offset so the partition moves on.

  kafka-console-consumer.sh --bootstrap-server broker:9092 --topic order.events.dlq \\
    --property print.headers=true --from-beginning

Each dead-letter message needs an owner and a replay path. A dead-letter topic nobody reads is a silent drop.`,
      },
      {
        title: 'Prune the dedup table',
        prompt: 'Keep the dedup table bounded. Remove rows older than the longest possible redelivery window.',
        reference: `Redeliveries come from the last committed offset, so a window of 30 days is far longer than any replay. Delete in batches so the job does not lock the table:

  DELETE FROM consumer.processed_events
  WHERE ctid IN (
    SELECT ctid FROM consumer.processed_events
    WHERE processed_at < now() - INTERVAL '30 days'
    LIMIT 5000
  );

Repeat until the statement deletes zero rows. Check the window against the Kafka retention and the longest consumer lag you have seen.`,
      },
    ],
    review: [
      'The effect and the dedup row are written in one transaction',
      'Offsets are committed after the transaction, never before',
      'The dead-letter path keeps the original headers',
      'Pruning runs in batches and has a window longer than the longest redelivery',
    ],
    deploy: [
      'Deploy the table migration before the consumer that reads it',
      'Run the new consumer in a separate group against staging, then switch the group name',
      'Keep the old consumer able to restart with the new code path for one release',
    ],
    monitoring: [
      'Duplicate rate: duplicate results divided by total results, per hour',
      'Dead-letter messages per hour and their error types',
      'Consumer lag per partition',
      'Size of consumer.processed_events and its growth per day',
    ],
    roadmap: ['delivery-semantics', 'outbox-cdc', 'distributed-systems'],
  },
  {
    id: 'tk-outbox-dual-write',
    kind: 'ticket',
    title: 'Replace a dual write with a transactional outbox',
    label: 'Fictional scenario for practice.',
    context: 'An order service saves the order to PostgreSQL, then publishes an order event to Kafka in a second call. If the publish fails after the commit, the event is lost. If the process stops between the two calls, the order exists without its event. This is the dual-write problem, and a polling publisher is one fix. This ticket adds a polling relay to the order service.',
    requirements: [
      'The order row and an outbox row are written in one transaction.',
      'A relay publishes unpublished outbox rows in created_at order and marks them published.',
      'Two relay instances never publish the same row at the same time.',
      'Published rows are deleted after seven days.',
    ],
    acceptance: [
      'A failed publish leaves the outbox row unpublished, and the next relay run publishes it.',
      'Two relay instances started together publish each row once in the normal case.',
      'The unpublished backlog age is exported as a metric.',
    ],
    files: [
      {
        path: 'db/migrations/0042_outbox.sql',
        lang: 'sql',
        code: `CREATE TABLE outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_type varchar(50) NOT NULL,
  aggregate_id varchar(50) NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

CREATE INDEX outbox_unpublished_idx ON outbox (created_at) WHERE published_at IS NULL;`,
      },
      {
        path: 'orders/create-order.ts',
        lang: 'ts',
        code: `import type { Pool } from 'pg'

export async function createOrder(pool: Pool, userId: string, amountMicros: number): Promise<string> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const order = await client.query(
      'INSERT INTO orders (user_id, amount_micros) VALUES ($1, $2) RETURNING id',
      [userId, amountMicros],
    )
    const orderId = String(order.rows[0].id)
    await client.query(
      'INSERT INTO outbox (aggregate_type, aggregate_id, payload) VALUES ($1, $2, $3)',
      ['order', orderId, JSON.stringify({ orderId, userId, amountMicros })],
    )
    await client.query('COMMIT')
    return orderId
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}`,
      },
      {
        path: 'relay/outbox-relay.ts',
        lang: 'ts',
        code: `import type { Pool } from 'pg'
import type { Producer } from 'kafkajs'

export async function relayBatch(pool: Pool, producer: Producer, batchSize = 500): Promise<number> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const picked = await client.query(
      'SELECT id, aggregate_type, aggregate_id, payload FROM outbox WHERE published_at IS NULL ORDER BY created_at LIMIT $1 FOR UPDATE SKIP LOCKED',
      [batchSize],
    )
    if (picked.rows.length === 0) {
      await client.query('COMMIT')
      return 0
    }
    await producer.send({
      topic: 'order.events',
      messages: picked.rows.map((r) => ({
        key: r.aggregate_id,
        value: JSON.stringify(r.payload),
        headers: { 'event-id': r.id, 'aggregate-type': r.aggregate_type },
      })),
    })
    await client.query('UPDATE outbox SET published_at = now() WHERE id = ANY($1::uuid[])', [picked.rows.map((r) => r.id)])
    await client.query('COMMIT')
    return picked.rows.length
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}`,
      },
    ],
    steps: [
      {
        title: 'Find the dual write',
        prompt: 'Locate the place where the order is saved and then published in two separate calls.',
        reference: `Search for the producer call in the order service and the nearest database write:

  grep -rn "producer.send\\|kafkaTemplate.send" src/ | head
  grep -rn "INSERT INTO orders" src/ | head

Two calls with no transaction between them is the dual write. Write the line numbers in the ticket. Every caller of the create path needs the new code, so list them too.`,
      },
      {
        title: 'Add the outbox table',
        prompt: 'Create the outbox table and the partial index for unpublished rows.',
        reference: `db/migrations/0042_outbox.sql adds the table. The partial index covers only unpublished rows, so it stays small after the backlog clears:

  psql -f db/migrations/0042_outbox.sql
  psql -c "EXPLAIN SELECT id FROM outbox WHERE published_at IS NULL ORDER BY created_at LIMIT 500;"

The plan should use outbox_unpublished_idx.`,
      },
      {
        title: 'Write the order and the outbox row together',
        prompt: 'Move the publish out of the request path and into the same transaction as the order insert.',
        reference: `orders/create-order.ts inserts both rows in one transaction. The request returns after the commit. The Kafka publish now happens in the relay, not in the request.

Check that no caller still publishes directly after the change:

  grep -rn "producer.send" src/orders/ | head

Any hit is a second publish path and will duplicate events.`,
      },
      {
        title: 'Run the relay with row locks',
        prompt: 'Publish unpublished rows in order, and let two relay instances run without double publishing in the normal case.',
        reference: `relay/outbox-relay.ts locks the rows it picks with FOR UPDATE SKIP LOCKED. A second instance skips locked rows and takes the next batch.

Be exact about the failure window. If the process dies after producer.send returns but before COMMIT, the rows stay unpublished and are sent again. Consumers must dedup on event-id. That is why tk-idempotent-consumer exists.

Schedule the relay every second, and loop while a batch is full:

  while true; do n=$(node dist/relay.js); [ "$n" -lt 500 ] && sleep 1; done`,
      },
      {
        title: 'Delete old published rows in batches',
        prompt: 'Keep the outbox small by deleting published rows after seven days, in batches.',
        reference: `  DELETE FROM outbox
  WHERE id IN (
    SELECT id FROM outbox
    WHERE published_at < now() - INTERVAL '7 days'
    LIMIT 1000
  );

Run it from a job, repeat until it deletes zero rows, and schedule it outside the relay so a long delete does not hold up publishing.`,
      },
    ],
    review: [
      'No publish call remains in the request path',
      'The relay commits only after the producer confirms the batch',
      'The retention delete runs in batches and not in one statement',
      'Headers carry the outbox id that consumers dedup on',
    ],
    deploy: [
      'Run the migration first, then deploy the order service with the outbox write',
      'Start the relay in shadow mode on staging and compare published counts with the old path',
      'Remove the old publish path only after one full week without a missing event',
    ],
    monitoring: [
      'Age of the oldest unpublished row, in seconds',
      'Rows published per minute by the relay',
      'Relay errors per hour',
      'Outbox table size and the number of rows older than seven days',
    ],
    roadmap: ['outbox-cdc', 'delivery-semantics'],
  },
  {
    id: 'tk-lettuce-redis-config',
    kind: 'ticket',
    title: 'Set Lettuce timeouts and topology refresh for a Redis Cluster client',
    label: 'Fictional scenario for practice.',
    context: 'A Java service calls Redis Cluster on the request path. In this simulation, after a failover the client kept sending commands to the old primary until a long timeout. Each stuck call held a request thread. The fix is shorter command timeouts, topology refresh that reacts to failover, and jittered reconnects. The values to use are: 500 ms connect timeout, 30 s periodic refresh, TCP keepalive, and full-jitter reconnect from 100 ms to 10 s.',
    requirements: [
      'Command timeout is 1 second. A stuck call cannot hold a request thread for longer.',
      'Topology refresh runs every 30 seconds and on adaptive triggers such as MOVED and failover.',
      'Connect timeout is 500 ms. TCP keepalive and TCP user timeout are on.',
      'Reconnect uses full-jitter backoff from 100 ms to 10 s.',
    ],
    acceptance: [
      'After a forced failover on staging, commands succeed within the refresh window and error rate returns to baseline.',
      'The application logs show a topology refresh on failover.',
      'A command against a dead node fails within about 1 second, not 60.',
    ],
    files: [
      {
        path: 'redis/LettuceConfig.java',
        lang: 'java',
        code: `package sim.redis;

import io.lettuce.core.SocketOptions;
import io.lettuce.core.TimeoutOptions;
import io.lettuce.core.cluster.ClusterClientOptions;
import io.lettuce.core.cluster.ClusterTopologyRefreshOptions;
import io.lettuce.core.cluster.RedisClusterClient;
import io.lettuce.core.resource.ClientResources;
import io.lettuce.core.resource.Delay;
import java.time.Duration;
import java.util.concurrent.TimeUnit;

public final class LettuceConfig {

    public static RedisClusterClient create(String uri) {
        ClientResources resources = ClientResources.builder()
                .reconnectDelay(Delay.fullJitter(Duration.ofMillis(100), Duration.ofSeconds(10), 100, TimeUnit.MILLISECONDS))
                .build();

        ClusterTopologyRefreshOptions refresh = ClusterTopologyRefreshOptions.builder()
                .enablePeriodicRefresh(Duration.ofSeconds(30))
                .enableAllAdaptiveRefreshTriggers()
                .dynamicRefreshSources(true)
                .build();

        SocketOptions socket = SocketOptions.builder()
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

        ClusterClientOptions options = ClusterClientOptions.builder()
                .topologyRefreshOptions(refresh)
                .socketOptions(socket)
                .timeoutOptions(TimeoutOptions.builder().fixedTimeout(Duration.ofSeconds(1)).build())
                .build();

        RedisClusterClient client = RedisClusterClient.create(resources, uri);
        client.setOptions(options);
        return client;
    }
}`,
      },
      {
        path: 'redis/cluster-check.sh',
        lang: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
NODE=\${1:-localhost:7000}
redis-cli -h "\${NODE%%:*}" -p "\${NODE##*:}" CLUSTER INFO | grep -E 'cluster_state|cluster_known_nodes'
redis-cli -h "\${NODE%%:*}" -p "\${NODE##*:}" CLUSTER NODES | awk '{print $2, $3, $9}'`,
      },
    ],
    steps: [
      {
        title: 'Set a command timeout that fits a request',
        prompt: 'Choose a command timeout that stops a stuck call before the request budget ends.',
        reference: `A request thread that waits 60 seconds on Redis blocks the pool for that long. Set the command timeout to 1 second with TimeoutOptions in redis/LettuceConfig.java. A request that cannot get a Redis answer in 1 second should fail fast and use the fallback path.

Check the timeout value in the running service with a log line at startup, not from memory.`,
      },
      {
        title: 'Refresh topology on a timer and on failover',
        prompt: 'Configure periodic refresh and adaptive triggers so the client learns a new primary without a restart.',
        reference: `ClusterTopologyRefreshOptions in LettuceConfig.java enables periodic refresh every 30 seconds and all adaptive triggers. Adaptive triggers fire on MOVED and ASK redirects and on persistent connection errors, so a failover is picked up sooner than the timer.

Check the cluster view the client sees:

  redis-cli -c -p 7000 CLUSTER NODES | grep master

The primary listed there must match the one serving writes.`,
      },
      {
        title: 'Fail fast on a dead connection',
        prompt: 'Set connect and TCP options so a dead peer is noticed in seconds.',
        reference: `connectTimeout 500 ms stops a connect attempt to a down node. TCP keepalive (idle 15 s, interval 5 s, count 3) and tcpUserTimeout 30 s stop a half-open connection from hanging on unacknowledged writes.

These TCP options need the native Linux epoll transport. On macOS they are ignored by the JVM transport, so test the behavior on a Linux staging host.`,
      },
      {
        title: 'Jitter the reconnects',
        prompt: 'Spread reconnect attempts so many clients do not reconnect at the same moment after a failover.',
        reference: `ClientResources uses Delay.fullJitter from 100 ms to 10 s. Each retry waits a random time up to the backoff ceiling, so clients spread out after a shared failure.

Verify the spread in the service logs. Many reconnects with the same timestamp means the jitter is not applied.`,
      },
      {
        title: 'Drill a failover on staging',
        prompt: 'Trigger a manual failover on staging and watch errors and topology refresh.',
        reference: `Pick a replica and promote it:

  redis-cli -h replica-host -p 7003 CLUSTER FAILOVER

Watch the error rate and the application log. Errors should rise for a few seconds, then fall as the client refreshes its view. Check the cluster after the drill:

  bash redis/cluster-check.sh replica-host:7003

Record the time from failover to recovery in the ticket. That number is the real result, not the timeout value.`,
      },
    ],
    review: [
      'Timeouts are set in one place and logged at startup',
      'Adaptive refresh and periodic refresh are both on',
      'The fallback path is used when Redis errors, and it is tested on staging',
      'No Redis call sits on a shared thread without a timeout',
    ],
    deploy: [
      'Change the timeout on one service instance first and compare error rate for an hour',
      'Run the failover drill on staging before production',
      'Do not change pool sizes in the same release as the timeouts',
    ],
    monitoring: [
      'Redis command timeouts per minute, per command type',
      'Topology refresh events per hour',
      'Time from failover to first successful command',
      'Reconnect attempts per minute and their spread',
    ],
    roadmap: ['redis-resilience', 'distributed-systems', 'java-reading'],
  },
  {
    id: 'tk-streams-suppression',
    kind: 'ticket',
    title: 'Stop duplicate intermediate window emits in a Kafka Streams count',
    label: 'Fictional scenario for practice.',
    context: 'A Kafka Streams topology counts push sends per campaign in 5-minute windows. The output topic gets a new count on every input record, so a dashboard shows many intermediate values for one window. A custom processor with a wall-clock punctuation is one option. This ticket uses Kafka Streams built-in suppress, which emits only the final count after the window closes.',
    requirements: [
      'Emit one count per campaign per window, after the window closes.',
      'Records that arrive up to 1 minute after the window end still count.',
      'The suppression buffer has a limit, so one hot campaign cannot exhaust memory.',
    ],
    acceptance: [
      'For one window, the output topic has one record per campaign with the final count.',
      'A record 30 seconds after the window end is counted in that window.',
      'The output key includes the window start, so downstream joins are unambiguous.',
    ],
    files: [
      {
        path: 'streams/CampaignWindowTopology.java',
        lang: 'java',
        code: `package sim.streams;

import java.time.Duration;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KeyValue;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.KTable;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.kstream.Suppressed;
import org.apache.kafka.streams.kstream.TimeWindows;
import org.apache.kafka.streams.kstream.Windowed;

public final class CampaignWindowTopology {

    public static void build(StreamsBuilder builder) {
        KTable<Windowed<String>, Long> counts = builder
                .stream("push.sends", Consumed.with(Serdes.String(), Serdes.String()))
                .selectKey((key, value) -> campaignId(value))
                .groupByKey()
                .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(5), Duration.ofMinutes(1)))
                .count();

        counts.suppress(Suppressed.untilWindowCloses(Suppressed.BufferConfig.maxRecords(100_000).emitEarlyWhenFull()))
                .toStream()
                .map((windowed, count) -> KeyValue.pair(windowed.key() + "@" + windowed.window().start(), count))
                .to("push.campaign.counts.5m", Produced.with(Serdes.String(), Serdes.Long()));
    }

    private static String campaignId(String value) {
        return value.substring(0, value.indexOf('|'));
    }
}`,
      },
      {
        path: 'streams/streams.properties',
        lang: 'properties',
        code: `application.id=campaign-window-counts
bootstrap.servers=broker:9092
default.key.serde=org.apache.kafka.common.serialization.Serdes$StringSerde
default.value.serde=org.apache.kafka.common.serialization.Serdes$StringSerde
num.stream.threads=3
commit.interval.ms=1000
cache.max.bytes.buffering=10485760
replication.factor=3`,
      },
    ],
    steps: [
      {
        title: 'Set window size and grace',
        prompt: 'Pick the window size and the grace period, and say what a late record does.',
        reference: `TimeWindows.ofSizeAndGrace(5 minutes, 1 minute) keeps a window open for one minute after its end, so a record that arrives up to 1 minute late still counts in its own window. A record later than that is dropped from the window and shows up in the dropped-records metric.

Write the grace value next to the window size in the ticket. It decides how long the suppression waits.`,
      },
      {
        title: 'Choose a bounded suppression buffer',
        prompt: 'Make the buffer bounded, and decide what happens when it is full.',
        reference: `Suppressed.BufferConfig.maxRecords(100_000) caps the buffer. emitEarlyWhenFull() emits the oldest windows early when the cap is reached, so memory stays bounded. shutDownWhenFull() stops the application instead. Early emit gives a dashboard a slightly early value. Shutdown gives a clear alarm. Pick one and write it down.

Unbounded buffering with a hot campaign grows with the number of open windows, so do not use BufferConfig.unbounded() in production.`,
      },
      {
        title: 'Shape the output key and value',
        prompt: 'Make the output key unique per campaign and window, and the value a Long count.',
        reference: `The map step writes campaign id and window start into the key. Produced.with uses Serdes.Long for the value, matching the count type. Downstream consumers read the key as campaignId at windowStartMillis.

Check the first record:

  kafka-console-consumer.sh --bootstrap-server broker:9092 --topic push.campaign.counts.5m \\
    --property print.key=true --from-beginning --max-messages 3`,
      },
      {
        title: 'Check one window end to end on staging',
        prompt: 'Send a known set of records into one window and check the single output.',
        reference: `Produce 5 records for one campaign in one 5-minute window, plus 1 record 30 seconds after the window end:

  kafka-console-producer.sh --bootstrap-server broker:9092 --topic push.sends \\
    --property parse.key=false

Expect one output record for that window with count 6. Before this change the same input gave 6 output records, one per input.`,
      },
      {
        title: 'Roll out beside the old topic',
        prompt: 'Keep the old topic for one week and compare counts for the same windows.',
        reference: `Run the old and new topologies on different output topics for a week. Compare the final count per campaign and window. The two must match. A mismatch means late records or the buffer behavior differ, and the rollout stops until the cause is known.

After one clean week, point dashboards at the new topic and remove the old topology.`,
      },
    ],
    review: [
      'The grace period is written next to the window size',
      'The suppression buffer is bounded and the full behavior is chosen on purpose',
      'The output key includes the window start',
      'Serdes match the value type on produce',
    ],
    deploy: [
      'Deploy with a new application.id only if the state store layout changes, and note the reset cost',
      'Watch consumer lag on the input topic while the new topology catches up',
      'Keep the old topology deployable for one week',
    ],
    monitoring: [
      'Records dropped as late, per hour',
      'Suppression buffer size and early emits per hour',
      'Output records per window per campaign, expected to be one',
      'Consumer lag on push.sends',
    ],
    roadmap: ['kafka-streams', 'kafka-core', 'processing-tradeoffs'],
  },
  {
    id: 'tk-feature-flag-rollout',
    kind: 'ticket',
    title: 'Roll out a feature flag in stages across pods',
    label: 'Fictional scenario for practice.',
    context: 'A new ranking rule ships behind a Togglz feature flag. It must reach 1 percent, then 10, 50 and 100 percent of users, with an immediate off switch. Pods must agree on the flag state. This ticket covers the rollout plan and the code path, not the storage choice.',
    requirements: [
      'The flag is off by default in code.',
      'The percentage rises in stages, and a user who is in at 1 percent stays in at every later stage.',
      'Setting the percentage to 0 turns the feature off for everyone without a deploy.',
      'Cleanup of the flag is scheduled when it reaches 100 percent.',
    ],
    acceptance: [
      'A user in the rollout keeps the same result across requests and pods at a fixed percentage.',
      'Setting 0 turns the feature off on every pod within the store refresh interval.',
      'The rollout plan lists stop conditions for each stage.',
    ],
    files: [
      {
        path: 'flags/Flags.java',
        lang: 'java',
        code: `package sim.flags;

import org.togglz.core.Feature;
import org.togglz.core.activation.ActivationParameter;
import org.togglz.core.annotation.DefaultActivationStrategy;
import org.togglz.core.annotation.Label;
import org.togglz.core.context.FeatureContext;

public enum Flags implements Feature {

    @Label("Ranked feed v2")
    @DefaultActivationStrategy(id = "gradual", parameters = {
            @ActivationParameter(name = "percentage", value = "0")
    })
    RANKED_FEED_V2;

    public boolean active() {
        return FeatureContext.getFeatureManager().isActive(this);
    }
}`,
      },
      {
        path: 'flags/rollout-plan.yaml',
        lang: 'yaml',
        code: `flag: RANKED_FEED_V2
owner: simulated-feed-team
stages:
  - percentage: 1
    hold: 24h
    stop_if: [error_rate_up_20pct, p95_up_15pct]
  - percentage: 10
    hold: 48h
    stop_if: [error_rate_up_20pct, p95_up_15pct]
  - percentage: 50
    hold: 48h
    stop_if: [error_rate_up_10pct, p95_up_10pct]
  - percentage: 100
    hold: 7d
cleanup_after: two releases at 100 percent
kill_switch: set percentage to 0`,
      },
    ],
    steps: [
      {
        title: 'Declare the flag off by default',
        prompt: 'Add the flag in code with a default of 0 percent, and check the default in one place.',
        reference: `flags/Flags.java declares RANKED_FEED_V2 with percentage 0. A new flag must never start on, because a deploy would turn it on for everyone before the plan starts.

Use the flag in one place only:

  if (Flags.RANKED_FEED_V2.active()) { return rankV2(feed); }
  return rankV1(feed);

Check the parameter names against the Togglz version in use. The names in the annotation are the ones the gradual strategy reads.`,
      },
      {
        title: 'Write the stages and stop rules',
        prompt: 'Put the percentages, the hold times and the stop conditions in a plan that a reviewer can read.',
        reference: `flags/rollout-plan.yaml lists four stages. Each stage has a hold time and stop conditions. A stage moves on only when its hold time has passed and no stop condition fired. The stop conditions name a metric, so a reviewer can check them.

Write the plan before the first stage. A plan written after the first problem is a rationalization.`,
      },
      {
        title: 'Keep the same users in at each stage',
        prompt: 'Make sure a user who got the feature at 1 percent still has it at 10 percent.',
        reference: `The gradual strategy hashes a stable user id into a bucket from 0 to 99. A user in bucket 0 is in at 1 percent, and at 10 percent the users in buckets 0 to 9 are in. Nobody drops out when the percentage rises.

Use the user id, not a session id, as the hash input. A session id changes on every login and gives each user a new bucket.`,
      },
      {
        title: 'Test the off switch',
        prompt: 'Set the flag to 0 and confirm every pod stops serving the feature.',
        reference: `Change the percentage in the shared store to 0. Then send requests to two different pods with the same user id and check both serve rankV1. Wait for the store refresh interval before you judge the result, and record the time it took.

If one pod keeps serving rankV2 after the refresh interval, the pods are reading different stores. Stop the rollout and fix that first.`,
      },
      {
        title: 'Remove the flag after 100 percent',
        prompt: 'Delete the flag and the old code path after the feature has been at 100 percent for two releases.',
        reference: `Remove the rankV1 path and the flag in one change, once two releases have shipped with the flag at 100 percent. Keep the removal in the same backlog item as the rollout so it is not forgotten.

A flag kept after cleanup is dead code with a live default.`,
      },
    ],
    review: [
      'The flag default is 0 in code',
      'Every stage has a hold time and stop conditions',
      'Bucketing uses the user id',
      'Removal of the flag is a planned item with a date',
    ],
    deploy: [
      'Deploy the code with the flag at 0',
      'Advance one stage per day at most, with a metric check before each change',
      'Announce each change in the release channel with the stage number',
    ],
    monitoring: [
      'Error rate and p95 latency for users in the flag and out of it',
      'Share of requests served by rankV2, compared with the planned percentage',
      'Time from flag change to all pods serving the new value',
    ],
    roadmap: ['cicd', 'observability'],
  },
]
