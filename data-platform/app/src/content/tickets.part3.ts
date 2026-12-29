import type { Ticket } from '../types'

export const ticketsPart3: Ticket[] = [
  {
    id: 'inc-consumer-lag-rebalance',
    kind: 'incident',
    title: 'Consumer lag spike after a rebalance storm',
    label: 'Fictional scenario for practice.',
    context: 'The push-loader consumer group reads the push events topic with 12 partitions across 6 instances. At 09:10 a slow downstream call pushed batch processing past max.poll.interval.ms. The broker removed the instances from the group, which triggered a rebalance. Each rebalance paused every partition, so the group never caught up. The alert fired on lag at 09:19. The signals and logs are synthetic.',
    requirements: [
      'Find the cause of the rebalances, not only the lag.',
      'Stop the rebalance loop first, then drain the backlog.',
      'Keep the input topic and the consumer group name unchanged.',
    ],
    acceptance: [
      'The rebalance count returns to 0 for one hour.',
      'Lag falls to the baseline of about 200 records within the time agreed in the postmortem.',
      'The postmortem names one cause and at least two prevention actions with owners.',
    ],
    files: [
      {
        path: 'ops/push-loader-consumer.properties',
        lang: 'properties',
        code: `bootstrap.servers=broker:9092
group.id=push-loader
group.instance.id=push-loader-pod-3
partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
session.timeout.ms=45000
max.poll.interval.ms=300000
max.poll.records=100
enable.auto.commit=false`,
      },
    ],
    signals: [
      {
        name: 'Consumer lag, group push-loader',
        unit: 'records',
        points: [210, 190, 205, 220, 198, 201, 215, 209, 204, 199, 230, 260, 1200, 8400, 22000, 41000, 58000, 61000, 55000, 47000, 39000, 30000, 21000, 12000, 6000, 2500, 900, 400, 250, 210],
        note: 'Synthetic. Baseline about 200. The spike starts at 09:10 and falls after the rebalance loop stops.',
      },
      {
        name: 'Rebalances per 10 minutes',
        unit: 'count',
        points: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 5, 9, 12, 14, 11, 8, 6, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0],
        note: 'Synthetic. Normal is 0. A value above 2 means the group is rebalancing repeatedly.',
      },
      {
        name: 'Batch processing p95',
        unit: 'ms',
        points: [85, 88, 84, 90, 86, 87, 89, 85, 88, 86, 92, 101, 140, 260, 480, 820, 1100, 1250, 1190, 980, 760, 610, 480, 380, 300, 240, 190, 160, 140, 120],
        note: 'Synthetic. The batch time rises first, then the rebalances start.',
      },
    ],
    logs: `2026-12-18T09:10:41.902Z WARN  [Consumer clientId=push-loader-3, groupId=push-loader] consumer poll timeout has expired. This means the time between subsequent calls to poll() was longer than the configured max.poll.interval.ms, which typically implies that the poll loop is spending too much time processing messages.
2026-12-18T09:10:41.905Z INFO  [Consumer clientId=push-loader-3, groupId=push-loader] Member push-loader-3-5a1e sending LeaveGroup request to coordinator broker-2:9092
2026-12-18T09:10:42.011Z INFO  [GroupCoordinator 2] Preparing to rebalance group push-loader in state PreparingRebalance with old generation 418 (__consumer_offsets-17)
2026-12-18T09:10:42.014Z INFO  [Consumer clientId=push-loader-1, groupId=push-loader] Revoke previously assigned partitions push.events-0, push.events-1, push.events-2, push.events-3
2026-12-18T09:10:44.330Z INFO  [GroupCoordinator 2] Stabilized group push-loader generation 419 (__consumer_offsets-17) with 5 members
2026-12-18T09:11:02.118Z WARN  [Consumer clientId=push-loader-4, groupId=push-loader] consumer poll timeout has expired
(synthetic log lines for practice; they are not from a real system)`,
    steps: [
      {
        title: 'Triage: is the group rebalancing?',
        prompt: 'Confirm whether lag comes from a rebalance loop or from slow processing alone.',
        reference: `  kafka-consumer-groups.sh --bootstrap-server broker:9092 --describe --group push-loader

  grep -E "poll timeout|LeaveGroup|Revoke previously" /var/log/push-loader/*.log | tail -50

Repeated "poll timeout" and LeaveGroup lines with new generation numbers mean a rebalance loop. Lag on every partition with no generation change means slow processing. Record the generation number at the start and the end of the window.`,
      },
      {
        title: 'Mitigate: stop the loop before draining',
        prompt: 'Reduce the work per poll and restart instances one at a time so the group settles.',
        reference: `Lower max.poll.records so one poll returns less work. Do not add instances during the loop: each new member adds a rebalance.

  kubectl -n push set env deployment/push-loader MAX_POLL_RECORDS=100
  kubectl -n push rollout restart deployment/push-loader
  kubectl -n push rollout status deployment/push-loader

Wait for the rebalance count to reach 0 before you change anything else. Then watch lag fall.`,
      },
      {
        title: 'Find the root cause',
        prompt: 'Find what made one batch exceed max.poll.interval.ms.',
        reference: `The batch calls a provider over HTTP with a 30 second timeout and up to three retries inside the poll loop. A batch of 500 records with slow responses takes more than 5 minutes, which is the default max.poll.interval.ms.

Check the batch size and the retry path in the code, then confirm with a timing log around the batch:

  grep -n "max.poll.records\\|retry" push-loader/src/main/resources/application.yml

Also check the assignor. The eager assignor revokes every partition on each rebalance, which is why the whole group stopped, not only the slow member.`,
      },
      {
        title: 'Prevent the next storm',
        prompt: 'Change the consumer config and the batch path so one slow batch cannot remove a member.',
        reference: `ops/push-loader-consumer.properties sets the changes:

  partition.assignment.strategy=CooperativeStickyAssignor   # moves only the partitions that change owner
  group.instance.id=push-loader-pod-3                       # static membership: a restart does not rebalance
  session.timeout.ms=45000
  max.poll.records=100
  enable.auto.commit=false

Also move the provider call out of the poll loop, or bound the batch time so the loop returns to poll in time. Static membership and the cooperative assignor are the two changes that stop a restart from pausing the whole group.`,
      },
      {
        title: 'Write the postmortem',
        prompt: 'Record the timeline, impact, cause and actions in the postmortem template.',
        reference: `Use ops/postmortem-template.md with these entries:

  Impact: lag peaked near 61000 records, about 2 hours above baseline (synthetic).
  Detection: lag alert at 09:19, 9 minutes after the first poll timeout.
  Root cause: a slow provider call inside the poll loop, with the eager assignor revoking all partitions on each rebalance.
  Actions:
    - owner, date: move the provider call out of the poll loop
    - owner, date: switch to CooperativeStickyAssignor and static membership
    - owner, date: alert on rebalances per 10 minutes above 2

Mark the lag alert as detected late if it fired after the first poll timeout.`,
      },
    ],
    review: [
      'The rebalance cause is confirmed from the log and the generation number, not assumed',
      'The consumer config change is in version control and reviewed',
      'Actions in the postmortem have owners and dates',
    ],
    deploy: [
      'Change max.poll.records on one instance first and watch the rebalance count',
      'Roll the config to all instances one at a time',
      'Do not change the group name or the topic during the incident',
    ],
    monitoring: [
      'Rebalances per 10 minutes, per group',
      'Consumer lag per partition',
      'Batch processing p95 and max',
      'Poll timeout log lines per hour',
    ],
    roadmap: ['kafka-core', 'kafka-streams', 'observability'],
  },
  {
    id: 'inc-redis-failover-stale-topology',
    kind: 'incident',
    title: 'Redis Cluster failover left clients on the old primary',
    label: 'Fictional scenario for practice.',
    context: 'A session cache runs on Redis Cluster with a primary and replicas per shard. A node was replaced during maintenance and a replica was promoted. Some client instances kept sending commands to the old primary address for several minutes. Each stuck call waited for the default command timeout, so request threads filled up. The client used defaults: no adaptive topology refresh and a long command timeout. The signals and logs are synthetic.',
    requirements: [
      'Restore request latency and error rate first.',
      'Find out which client setting let the stale topology last this long.',
      'Do not change the cluster topology during the incident beyond the failover that already happened.',
    ],
    acceptance: [
      'Command timeouts return to baseline within 5 minutes of the mitigation.',
      'The postmortem names the default that caused the delay, and the config that replaces it.',
      'A failover drill on staging passes with the new config before the next maintenance window.',
    ],
    files: [
      {
        path: 'ops/redis-client-timeouts.yaml',
        lang: 'yaml',
        code: `redis:
  cluster:
    topology_refresh:
      periodic_seconds: 30
      adaptive_triggers: all
      dynamic_sources: true
  command_timeout_ms: 1000
  connect_timeout_ms: 500
  socket:
    keepalive: { idle_s: 15, interval_s: 5, count: 3 }
    tcp_user_timeout_s: 30
  reconnect_delay: { min_ms: 100, max_ms: 10000, jitter: full }`,
      },
    ],
    signals: [
      {
        name: 'Redis command timeouts per minute',
        unit: 'count',
        points: [0, 1, 0, 2, 1, 0, 0, 1, 0, 2, 0, 1, 3, 40, 210, 640, 880, 910, 870, 760, 540, 300, 120, 40, 8, 2, 1, 0, 1, 0],
        note: 'Synthetic. Baseline 0 to 2. The peak lasts about 12 minutes.',
      },
      {
        name: 'Request p99 latency',
        unit: 'ms',
        points: [120, 118, 122, 119, 125, 121, 117, 123, 120, 119, 124, 130, 180, 650, 1400, 2300, 2900, 3100, 3000, 2600, 1800, 1100, 500, 260, 180, 150, 135, 128, 124, 121],
        note: 'Synthetic. Requests wait on stuck Redis calls, so p99 rises with the timeouts.',
      },
    ],
    logs: `2026-03-30T14:02:11.408Z WARN  io.lettuce.core.cluster.topology.ClusterTopologyRefreshScheduler - synthetic: periodic topology refresh not enabled for this client
2026-03-30T14:02:19.770Z ERROR session-cache - Command GET session:9f2 failed
io.lettuce.core.RedisCommandTimeoutException: Command timed out after 60 second(s)
  at io.lettuce.core.internal.ExceptionFactory.createTimeoutException(ExceptionFactory.java)
2026-03-30T14:02:20.001Z WARN  io.lettuce.core.RedisChannelHandler - Connection to 10.0.4.12:6379 is inactive, reconnecting
2026-03-30T14:03:02.512Z ERROR session-cache - Command SET session:44b failed: MOVED 3999 10.0.4.18:6379 (client still routes slot 3999 to 10.0.4.12)
2026-03-30T14:05:40.330Z INFO  session-cache - Topology refreshed after manual restart of instance session-cache-7
(synthetic log lines for practice; they are not from a real system)`,
    steps: [
      {
        title: 'Triage: compare the client view with the cluster',
        prompt: 'Show which node the cluster says is the primary, and which node the clients still use.',
        reference: `From a healthy node, read the cluster view:

  redis-cli -h 10.0.4.18 -p 6379 CLUSTER NODES | grep master
  redis-cli -h 10.0.4.18 -p 6379 CLUSTER INFO | grep cluster_state

The old primary should show as a replica or as failed. Then check the client: the log lines that name 10.0.4.12 for slot writes are the stale route. A MOVED error that points to a new address is the client learning the new primary too slowly.`,
      },
      {
        title: 'Mitigate: restart stale instances, one at a time',
        prompt: 'Restore service on the instances that still route to the old primary.',
        reference: `The rolling restart forces each instance to fetch a fresh topology. Restart one at a time, and wait for it to become ready before the next:

  kubectl -n sessions rollout restart deployment/session-cache-client
  kubectl -n sessions rollout status deployment/session-cache-client

A restart is the fast fix. It does not fix the cause, so the next failover will repeat the same delay until the config changes.`,
      },
      {
        title: 'Find the root cause in the client defaults',
        prompt: 'Name the two client settings that let the stale route last for minutes.',
        reference: `Lettuce defaults that matter here:
  - command timeout: 60 seconds, so a stuck call holds its thread for a minute
  - periodic and adaptive topology refresh: off unless enabled, so MOVED replies do not trigger a refresh

Check the running config in the service:

  grep -rn "ClusterTopologyRefreshOptions\\|TimeoutOptions\\|fixedTimeout" session-cache-client/src/

If neither call appears, the defaults were in use. That is the root cause, and the fix is the config in ops/redis-client-timeouts.yaml.`,
      },
      {
        title: 'Prevent: set the config and drill the failover',
        prompt: 'Apply the timeouts and refresh settings, then run a failover drill on staging.',
        reference: `Apply the values in ops/redis-client-timeouts.yaml, which match tk-lettuce-redis-config. Then drill on staging:

  redis-cli -h replica-host -p 7003 CLUSTER FAILOVER
  redis-cli -h replica-host -p 7003 CLUSTER NODES | grep master

Pass criteria: command timeouts stay below 1 second for the failover window, and clients reach the new primary within the refresh window. Repeat the drill before each maintenance window that replaces a node.`,
      },
      {
        title: 'Write the postmortem',
        prompt: 'Record the timeline, the default that caused the delay, and the actions.',
        reference: `Use ops/postmortem-template.md:

  Impact: session reads timed out for about 12 minutes, peak 910 timeouts per minute (synthetic).
  Detection: timeout alert fired on the second minute; the alert threshold was too high to page.
  Root cause: default 60 second command timeout and no adaptive refresh, so clients kept the old route.
  Actions:
    - owner, date: apply the Lettuce timeout and refresh config
    - owner, date: add a failover drill to the maintenance checklist
    - owner, date: lower the timeout alert threshold and page on it`,
      },
    ],
    review: [
      'The root cause names the client default and the config that replaces it',
      'The mitigation is marked temporary in the postmortem',
      'The drill result is attached to the action item',
    ],
    deploy: [
      'Roll the config to one instance, then to all, one at a time',
      'Run the failover drill on staging before the production change',
      'Keep the restart as the documented fallback',
    ],
    monitoring: [
      'Redis command timeouts per minute, per command',
      'Topology refresh events per hour',
      'Request p99 latency for the session endpoint',
      'Time from failover to first successful command on each instance',
    ],
    roadmap: ['redis-resilience', 'distributed-systems', 'observability'],
  },
  {
    id: 'inc-outbox-unpublished-growth',
    kind: 'incident',
    title: 'Outbox table grows because the relay is stuck on one row',
    label: 'Fictional scenario for practice.',
    context: 'An order service writes an outbox row in the same transaction as each order. A polling relay publishes unpublished rows in created_at order. A new order type produced a payload above the broker message size limit. The relay retried that oldest row on every run and never reached newer rows. The unpublished count and table size grew for about 2 hours. The signals and logs are synthetic.',
    requirements: [
      'Restore publishing for the newer rows first.',
      'Keep the oversized event recorded, not silently dropped.',
      'Find out why the relay had no per-row failure handling.',
    ],
    acceptance: [
      'The unpublished backlog returns to baseline and stays there for one hour.',
      'The oversized event is in a parked table with its error text.',
      'A check blocks a payload above the limit before it reaches the outbox.',
    ],
    files: [
      {
        path: 'ops/outbox-park.sql',
        lang: 'sql',
        code: `CREATE TABLE IF NOT EXISTS outbox_parked (
  id uuid PRIMARY KEY,
  aggregate_type varchar(50) NOT NULL,
  aggregate_id varchar(50) NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL,
  parked_at timestamptz NOT NULL DEFAULT now(),
  error_text text NOT NULL
);

BEGIN;
INSERT INTO outbox_parked (id, aggregate_type, aggregate_id, payload, created_at, error_text)
SELECT id, aggregate_type, aggregate_id, payload, created_at, 'payload above broker max.message.bytes'
FROM outbox
WHERE id = :'poison_id';
DELETE FROM outbox WHERE id = :'poison_id';
COMMIT;`,
      },
    ],
    signals: [
      {
        name: 'Unpublished outbox rows',
        unit: 'rows',
        points: [120, 130, 118, 140, 125, 160, 210, 380, 900, 2100, 4300, 7800, 12000, 18500, 25000, 33000, 41000, 50200, 61000, 72000, 83000, 94000, 103000, 111000, 118000, 126000, 133000, 140000, 147000, 154000],
        note: 'Synthetic. Baseline near 120. The count rises every minute after the poison row blocks the relay.',
      },
      {
        name: 'Relay batches published per minute',
        unit: 'batches',
        points: [60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 58, 40, 12, 3, 1, 0, 0, 0, 0, 0, 0],
        note: 'Synthetic. Normal is one batch per second. The output falls to 0 when the relay is stuck.',
      },
      {
        name: 'Outbox table size',
        unit: 'MB',
        points: [52, 52, 53, 53, 53, 54, 55, 57, 60, 65, 71, 79, 88, 99, 111, 125, 140, 157, 175, 194, 214, 235, 257, 280, 304, 329, 355, 382, 410, 439],
        note: 'Synthetic. Growth is steady after the first hour because dead rows are not removed.',
      },
    ],
    logs: `2026-12-18T03:12:44Z LOG   automatic vacuum of table app.public.outbox: index scans 1, dead row versions 0 (synthetic)
2026-12-18T03:13:01Z INFO  relay batch size=500 published=0 took=4 ms
2026-12-18T03:13:02Z ERROR relay SerializationException: record size 1,482,113 bytes exceeds max.message.bytes 1048576 (topic order.events, key 77a1)
2026-12-18T03:13:02Z WARN  relay retrying oldest row id=6f1c2a9e attempt=412 (synthetic attempt count)
2026-12-18T03:13:03Z INFO  relay batch size=500 published=0 took=3 ms
(synthetic log lines for practice; they are not from a real system)`,
    steps: [
      {
        title: 'Triage: is the relay stuck or slow?',
        prompt: 'Show that the relay publishes nothing and that the same row keeps failing.',
        reference: `  SELECT COUNT(*) FILTER (WHERE published_at IS NULL) AS unpublished,
         now() - MIN(created_at) FILTER (WHERE published_at IS NULL) AS oldest_age
  FROM outbox;

  grep -E "retrying oldest|SerializationException" /var/log/order-relay/*.log | tail -20

The same id in every retry line, with rising attempts, means a poison row. A slow relay shows batches that publish rows, just slowly.`,
      },
      {
        title: 'Mitigate: park the poison row and let the relay move on',
        prompt: 'Move the oversized row to a parked table with its error, then restart the relay.',
        reference: `Find the id from the log line, then run ops/outbox-park.sql with that id:

  psql -v poison_id='6f1c2a9e-...' -f ops/outbox-park.sql

Restart the relay and watch the batches. Published count should rise within one minute. Do not delete the row. The parked row is the record of the event that could not be sent.`,
      },
      {
        title: 'Find the root cause in the relay',
        prompt: 'Explain why one row blocked every newer row.',
        reference: `The relay orders by created_at and takes the first 500 unpublished rows. If publishing the batch fails for one row, the whole batch fails. The same first rows come back every run, so no newer row is ever reached.

Check the batch code for per-row handling. If a failure marks the whole batch as failed, that is the cause. The relay has no attempts counter and no parked state.`,
      },
      {
        title: 'Prevent: check size before insert and park after N attempts',
        prompt: 'Block oversized payloads at write time, and make the relay skip a row after a fixed number of attempts.',
        reference: `Write time: reject a payload above the broker limit before the outbox insert. Use the same limit as the broker, or a lower one with margin. Relay time: add an attempts column, publish rows one at a time for failed batches, and park a row after 5 failed attempts with error_text. An alert fires when any row is parked, because a parked row is an event that did not reach the topic.`,
      },
      {
        title: 'Write the postmortem',
        prompt: 'Record the timeline, the blocked rows, and the actions.',
        reference: `Use ops/postmortem-template.md:

  Impact: about 154000 unpublished rows at peak, delay about 2 hours (synthetic).
  Detection: the relay batch-rate alert, 40 minutes after the first failure.
  Root cause: one oversized payload blocked the relay batch; no per-row failure handling.
  Actions:
    - owner, date: size check before insert
    - owner, date: per-row retry with attempts and parking
    - owner, date: alert on parked rows and on the oldest unpublished age`,
      },
    ],
    review: [
      'The parked row keeps its original payload and error text',
      'No migration deletes outbox rows without a parked copy',
      'The size limit at write time matches the broker limit',
    ],
    deploy: [
      'Deploy the attempts column and the parking code before enabling per-row publishing',
      'Park one known test row on staging and check the alert fires',
      'Keep the relay restart as the documented first step',
    ],
    monitoring: [
      'Unpublished row count and age of the oldest unpublished row',
      'Relay batches published per minute',
      'Parked rows per day',
      'Outbox table size and row count',
    ],
    roadmap: ['outbox-cdc', 'delivery-semantics', 'observability'],
  },
  {
    id: 'inc-cdc-duplicates-restart',
    kind: 'incident',
    title: 'Duplicate events after a connector restart',
    label: 'Fictional scenario for practice.',
    context: 'A Debezium connector reads an outbox table and writes events to Kafka. The connect worker ran out of memory during a node drain and restarted the task. After the restart, events between the last flushed offset and the crash were published again. The warehouse loader had no dedup on event id, so counts were inflated for about one hour. The signals and logs are synthetic.',
    requirements: [
      'Remove the duplicate rows from the warehouse for the affected window.',
      'Stop the restarts first, then reduce the window of replay.',
      'Make the loader safe to replay, so the next restart does not inflate counts.',
    ],
    acceptance: [
      'Distinct event ids equal total rows for the affected window after the fix.',
      'Task restarts return to 0 for 24 hours.',
      'A restart in the test environment produces duplicates that the loader removes.',
    ],
    files: [
      {
        path: 'ops/connect-worker.properties',
        lang: 'properties',
        code: `offset.flush.interval.ms=10000
offset.flush.timeout.ms=5000
task.shutdown.graceful.timeout.ms=30000
offset.storage.topic=connect-offsets
offset.storage.replication.factor=3`,
      },
      {
        path: 'ops/duplicate-check.sql',
        lang: 'sql',
        code: `SELECT event_id, COUNT(*) AS copies
FROM warehouse.order_events_staging
WHERE ingested_at >= TIMESTAMP '2026-12-18 03:00' AND ingested_at < TIMESTAMP '2026-12-18 04:00'
GROUP BY event_id
HAVING COUNT(*) > 1
ORDER BY copies DESC
LIMIT 50;`,
      },
    ],
    signals: [
      {
        name: 'Duplicate event rate',
        unit: 'percent',
        points: [0.1, 0.1, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1, 6.8, 14.2, 9.1, 3.4, 1.2, 0.5, 0.2, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1],
        note: 'Synthetic. Baseline near 0.1 percent. The spike follows the task restart.',
      },
      {
        name: 'Connector task restarts per 10 minutes',
        unit: 'count',
        points: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        note: 'Synthetic. Normal is 0.',
      },
    ],
    logs: `2026-12-18T03:04:12Z WARN  [connector=orders-outbox|task=0] task stopped: worker process exited with code 137 (synthetic, OOM kill during node drain)
2026-12-18T03:04:40Z INFO  [connector=orders-outbox] restarting task 0
2026-12-18T03:04:41Z INFO  [connector=orders-outbox] streaming from last flushed LSN 0/3A4F1C0 (synthetic)
2026-12-18T03:04:42Z INFO  [connector=orders-outbox] offset flush interval 60000 ms, last committed offset written at 03:03:00
2026-12-18T03:04:55Z WARN  duplicate event id 6f1c2a9e seen at order.events partition=4 offset=918223 and offset=918290 (synthetic)
(synthetic log lines for practice; they are not from a real system)`,
    steps: [
      {
        title: 'Triage: confirm the duplicates are replays',
        prompt: 'Show that duplicate event ids appear only after a restart, and that the copies come from the same window.',
        reference: `Run ops/duplicate-check.sql for the window, then compare the copy times with the restart time:

  psql -f ops/duplicate-check.sql

  grep -E "restarting task|exited with code" /var/log/connect/*.log | tail -20

If copies cluster just after a restart, the cause is replay. If copies appear across the whole window with no restart, look at the producer or the loader first.`,
      },
      {
        title: 'Mitigate: stop the restarts, then clean the warehouse',
        prompt: 'Find why the worker is killed, and remove the duplicate rows for the window.',
        reference: `Check the worker memory limit and the drain behavior:

  kubectl -n connect describe pod connect-worker-0 | grep -A3 "Last State"
  kubectl -n connect get pdb

Give the worker enough memory for its task, and set a PodDisruptionBudget so a drain does not stop the only task. For the warehouse, keep one row per event id for the affected window:

  DELETE FROM warehouse.order_events_staging a
  USING warehouse.order_events_staging b
  WHERE a.event_id = b.event_id AND a.ingested_at > b.ingested_at
    AND a.batch_id = :affected_batch;

Check the distinct count afterward.`,
      },
      {
        title: 'Find the root cause',
        prompt: 'Explain why a restart replays events and why the loader counted them.',
        reference: `The worker commits source offsets on a timer, here every 60 seconds. A crash replays everything since the last commit. That is at-least-once delivery, not exactly-once. A claim of exactly-once without a stated mechanism is not something the design can rely on.

The loader had no dedup on event id. It counted each copy. The fix is in the loader, not in the connector.`,
      },
      {
        title: 'Prevent: shorten the replay window and dedup in the loader',
        prompt: 'Lower the flush interval, give the worker room to shut down, and dedup on event id.',
        reference: `ops/connect-worker.properties sets offset.flush.interval.ms to 10000. A crash replays at most about 10 seconds of events. The cost is more offset writes, so watch the offset topic. The loader merges on event_id as in mc-pipeline, so a replay of any length writes nothing new.

Alert on any task restart. A restart is an event to explain, not a normal state.`,
      },
      {
        title: 'Write the postmortem',
        prompt: 'Record the timeline, the affected window, and the actions.',
        reference: `Use ops/postmortem-template.md:

  Impact: duplicate rate peaked at 14.2 percent for about 15 minutes; about one hour of counts inflated (synthetic).
  Detection: a finance dashboard mismatch, reported by a person, not an alert.
  Root cause: OOM kill of the connect task, a 60 second offset flush, and no dedup on event id in the loader.
  Actions:
    - owner, date: worker memory and PodDisruptionBudget
    - owner, date: flush interval 10 seconds and offset topic check
    - owner, date: loader merge on event id, with a test on a replay
    - owner, date: alert on task restarts`,
      },
    ],
    review: [
      'The cause names the replay window and the flush interval',
      'The warehouse cleanup is scoped to one batch and checked by distinct count',
      'The postmortem does not rely on exactly-once without a mechanism',
    ],
    deploy: [
      'Change the flush interval on one worker first and check the offset topic size',
      'Deploy the loader merge before changing the connector',
      'Confirm the PodDisruptionBudget with a drain on staging',
    ],
    monitoring: [
      'Duplicate event rate per hour in the staging table',
      'Connector task restarts per day',
      'Offset topic write rate after the flush change',
      'Distinct event id count against row count for each batch',
    ],
    roadmap: ['outbox-cdc', 'delivery-semantics', 'kubernetes'],
  },
  {
    id: 'inc-llm-gateway-latency',
    kind: 'incident',
    title: 'LLM gateway latency rises at high request rate',
    label: 'Fictional scenario for practice.',
    context: 'A gateway in front of several LLM providers serves internal services. A new batch job raised the request rate to about 650 requests per second for 20 minutes. One provider key slot hit its rpm limit and returned 429. The router moved traffic to the fallback deployment, which had less headroom. The cache hit rate fell because the batch prompts were unique. Gateway replicas scaled up and opened more database connections than the database allowed. The signals and logs are synthetic.',
    requirements: [
      'Restore latency for interactive traffic first, before the batch job finishes.',
      'Find out which limit was reached first, and in what order.',
      'Keep the per-team budgets and the audit log running during the incident.',
    ],
    acceptance: [
      'Interactive p95 latency returns to baseline within 10 minutes of the mitigation.',
      'The postmortem names the limit that broke first and the next limit it exposed.',
      'Capacity limits per key and per team are in the config and checked in the release process.',
    ],
    files: [
      {
        path: 'ops/litellm-router-limits.yaml',
        lang: 'yaml',
        code: `model_list:
  - model_name: chat-default
    litellm_params:
      model: openai/gpt-main
      api_key: os.environ/PROVIDER_KEY_A
      rpm: 600
  - model_name: chat-default
    litellm_params:
      model: openai/gpt-backup
      api_key: os.environ/PROVIDER_KEY_B
      rpm: 300

router_settings:
  num_retries: 1
  timeout: 20
  allowed_fails: 3
  cooldown_time: 60

general_settings:
  database_connection_pool_limit: 10`,
      },
    ],
    signals: [
      {
        name: 'Gateway p95 latency',
        unit: 'ms',
        points: [900, 910, 905, 898, 915, 920, 930, 940, 1050, 1300, 1900, 2600, 3600, 4900, 6100, 7200, 8100, 8800, 9200, 9100, 8700, 8000, 7300, 6400, 5200, 3900, 2700, 1800, 1200, 980],
        note: 'Synthetic. Baseline near 900 ms. Latency tracks the batch request rate with a lag.',
      },
      {
        name: 'Gateway requests per second',
        unit: 'req/s',
        points: [300, 305, 310, 302, 298, 312, 320, 330, 345, 360, 380, 410, 450, 500, 560, 610, 640, 650, 655, 652, 648, 640, 600, 560, 520, 480, 420, 380, 350, 330],
        note: 'Synthetic. The batch job adds about 350 req/s on top of the usual 300.',
      },
      {
        name: 'Upstream 429 responses',
        unit: 'percent',
        points: [0.2, 0.1, 0.3, 0.2, 0.1, 0.2, 0.4, 0.3, 0.6, 1.1, 2.4, 4.8, 7.9, 11.5, 15.2, 18.0, 19.6, 20.3, 19.9, 20.1, 18.2, 14.5, 9.8, 6.1, 3.2, 1.5, 0.8, 0.4, 0.2, 0.2],
        note: 'Synthetic. Baseline under 0.5 percent. The rise matches the rpm limit on one key slot.',
      },
    ],
    logs: `2026-12-18T11:04:11Z ERROR litellm.proxy RateLimitError: 429 Too Many Requests from provider, key slot B, retry_after=2 (synthetic)
2026-12-18T11:04:12Z WARNING litellm.router deployment chat-default/gpt-main in cooldown 60s after 3 failures (synthetic)
2026-12-18T11:04:12Z INFO  litellm.router fallback triggered chat-default -> gpt-backup (synthetic)
2026-12-18T11:06:30Z ERROR litellm.proxy FATAL: sorry, too many clients already (postgres, synthetic)
2026-12-18T11:06:31Z INFO  cache hit rate 0.29 over last 5 minutes (synthetic)
(synthetic log lines for practice; they are not from a real system)`,
    steps: [
      {
        title: 'Triage: find the first limit that broke',
        prompt: 'Order the events by time: rate, 429s, fallback, database connections, cache.',
        reference: `Read the gateway and provider signals in time order. Check the per-key rate and the 429 count:

  curl -s http://localhost:9090/metrics | grep -E "upstream_responses.*429"
  kubectl -n llm-gateway-prod logs deployment/llm-gateway --since=30m | grep -E "RateLimitError|cooldown|fallback"

The first event is the key slot at its rpm limit. Fallback and database errors came after. Writing the order down is the triage result.`,
      },
      {
        title: 'Mitigate: protect interactive traffic first',
        prompt: 'Move batch traffic off the shared path and keep the database within its connection limit.',
        reference: `Pause the batch job or move it to a separate virtual key with a low rpm. Interactive keys keep their limits.

  curl -sS -X POST http://localhost:4000/key/update \\
    -H "Authorization: Bearer $MASTER_KEY" -H 'Content-Type: application/json' \\
    -d '{"key": "BATCH_KEY_ID", "rpm_limit": 60}'

Check the database connection count before scaling replicas:

  psql -c "SELECT count(*) FROM pg_stat_activity WHERE datname = 'litellm';"
  psql -c "SHOW max_connections;"

Do not add replicas until the connection count has room for them.`,
      },
      {
        title: 'Find the root cause and the second limit',
        prompt: 'Name the limit that broke first, and the one it exposed next.',
        reference: `The first limit is the rpm of one provider key slot: 600 requests per minute, about 10 per second, at a peak of 650 req/s split across deployments.

The second limit is the database connection pool. The gateway scaled from 3 to 12 replicas. Each replica opens its own pool. The default pool size times 12 replicas is more than the database allows.

The cache hit rate fell to 0.29 because the batch prompts were unique, so every request reached a provider.`,
      },
      {
        title: 'Prevent: per-key limits, pool sizing and a load test',
        prompt: 'Set limits per key and per team, size the pool for the replica maximum, and load test at twice the peak.',
        reference: `ops/litellm-router-limits.yaml sets rpm per deployment, allowed_fails and cooldown, and a database connection pool limit per replica. Size the pool so that replicas times pool size stays under the database connection limit with headroom. Use a pooler such as PgBouncer if the replica count must grow.

Run the staged load in the testing environment at twice the peak, and record where 429 rate and p95 break. Give the batch job its own key with a rate limit, so it cannot use interactive headroom.`,
      },
      {
        title: 'Write the postmortem',
        prompt: 'Record the timeline, both limits, and the actions.',
        reference: `Use ops/postmortem-template.md:

  Impact: interactive p95 about 9.2 seconds for about 20 minutes, 429 rate peak 20.3 percent (synthetic).
  Detection: p95 alert after 10 minutes above threshold, as designed.
  Root cause: a batch job sharing interactive keys hit one key slot rpm limit, then scaling exposed the database connection limit.
  Actions:
    - owner, date: batch virtual key with its own rpm limit
    - owner, date: pool size per replica and a connection budget check in the release process
    - owner, date: load test at 2x peak before any new batch job starts`,
      },
    ],
    review: [
      'Each batch job uses its own virtual key with a rate limit',
      'Connection pool size times maximum replicas is below the database limit',
      'The postmortem names both limits in the order they broke',
    ],
    deploy: [
      'Change the batch key rate limit before any other change in the incident',
      'Raise replicas only after the connection budget check passes',
      'Roll out pool size changes one environment at a time',
    ],
    monitoring: [
      'Interactive p95 latency, separate from batch traffic',
      '429 rate per provider key slot',
      'Database connections in use versus max_connections',
      'Cache hit rate per model',
      'Fallback count per hour',
    ],
    roadmap: ['llm-gateway', 'kubernetes', 'observability'],
  },
]
