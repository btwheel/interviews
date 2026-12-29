export type TaskKind = 'lesson' | 'sql' | 'challenge' | 'lab' | 'ticket' | 'interview' | 'mock' | 'revision'

export interface PlanTask {
  kind: TaskKind
  ref: string
  minutes: number
  note?: string
}

export interface Milestone {
  id: string
  title: string
  why: string
  learn: string[]
  buildsOn: string[]
  optional?: boolean
  tasks: PlanTask[]
}

const read = (ref: string, minutes: number): PlanTask => ({ kind: 'lesson', ref, minutes })
const sql = (ref: string): PlanTask => ({ kind: 'sql', ref, minutes: 10 })
const code = (ref: string, minutes = 30): PlanTask => ({ kind: 'challenge', ref, minutes })
const lab = (ref: string, minutes: number): PlanTask => ({ kind: 'lab', ref, minutes })
const ticket = (ref: string, minutes = 45): PlanTask => ({ kind: 'ticket', ref, minutes })
const interview = (ref: string): PlanTask => ({ kind: 'interview', ref, minutes: 20, note: 'Answer 2 questions out loud' })

export const milestones: Milestone[] = [
  {
    id: 'm1', title: 'Foundations: the role, SQL and coding rounds',
    why: 'Everything later is data moving between tables and topics. You need fluent SQL before you can judge indexes, CDC or a warehouse.',
    learn: ['What a data platform role owns', 'Joins, GROUP BY, window functions and CTEs', 'How to talk through a coding problem'],
    buildsOn: [],
    tasks: [read('orientation', 60), read('sql-analytics', 150), read('coding-interview', 45), sql('sql-01'), sql('sql-02'), sql('sql-03'), sql('sql-04'), sql('sql-05'), code('two-sum-trades', 25), code('validate-rule-brackets', 25), code('dedup-idempotency-key', 25), interview('sql')],
  },
  {
    id: 'm2', title: 'Inside the database: PostgreSQL',
    why: 'CDC reads the PostgreSQL write-ahead log, and every pipeline starts in a transactional table. Learn how the database stores, indexes and commits first.',
    learn: ['Query plans and when an index helps', 'MVCC and isolation levels', 'What the WAL is and who reads it'],
    buildsOn: ['m1'],
    tasks: [read('postgres-internals', 180), lab('lab-sql', 60), sql('sql-06'), sql('sql-07'), sql('sql-08'), sql('sql-09'), sql('sql-10'), sql('sql-17'), ticket('tk-keyset-trades'), code('max-sum-k-minutes', 25), code('merge-market-sessions', 25), interview('sql')],
  },
  {
    id: 'm3', title: 'Data modeling and processing trade-offs',
    why: 'Before streams and pipelines, know where data ends up: OLTP vs OLAP vs streaming, and how a warehouse fact table is shaped and loaded.',
    learn: ['OLTP, OLAP and streaming, and when each wins', 'Facts, dimensions, raw and curated layers', 'Idempotent loads and data quality checks'],
    buildsOn: ['m2'],
    tasks: [read('processing-tradeoffs', 90), read('data-modeling', 150), sql('sql-11'), sql('sql-12'), sql('sql-13'), sql('sql-14'), sql('sql-15'), sql('sql-16'), sql('sql-18'), code('group-events-by-anagram', 25), code('top-k-frequent-symbols'), interview('modeling')],
  },
  {
    id: 'm4', title: 'Kafka basics',
    why: 'Kafka is the transport in most event data flows. Topics, partitions and consumer groups are the vocabulary for everything after this.',
    learn: ['Topics, partitions, offsets and replication', 'Producers, acks and keys', 'Consumer groups and rebalancing'],
    buildsOn: ['m1'],
    tasks: [read('kafka-core', 180), lab('lab-kafka', 90), code('longest-unique-order-id-run'), code('balance-changes-sum-to-k'), interview('kafka')],
  },
  {
    id: 'm5', title: 'Reliable messaging and failures',
    why: 'With Kafka basics in place, learn what happens when things fail: duplicates, retries and why "exactly once" is narrower than it sounds.',
    learn: ['At-most, at-least and exactly-once, and their limits', 'Idempotent consumers, retries and dead-letter topics', 'Timeouts, backoff and circuit breakers'],
    buildsOn: ['m4'],
    tasks: [read('delivery-semantics', 120), read('distributed-systems', 120), lab('lab-backend', 60), ticket('tk-idempotent-consumer'), ticket('inc-consumer-lag-rebalance'), code('closest-pair-sum-sorted-book'), code('daily-price-next-higher'), interview('distributed')],
  },
  {
    id: 'm6', title: 'Outbox and change data capture',
    why: 'This joins PostgreSQL and reliable messaging: the outbox row and Debezium turn a database commit into a Kafka event without a dual write.',
    learn: ['Why a dual write loses events', 'Outbox table and Debezium EventRouter', 'Replication slots and what a restart replays'],
    buildsOn: ['m2', 'm5'],
    tasks: [read('outbox-cdc', 180), lab('lab-cdc', 120), ticket('tk-outbox-dual-write'), ticket('inc-outbox-unpublished-growth'), ticket('inc-cdc-duplicates-restart'), code('first-log-entry-at-or-after'), code('search-rotated-tick-ladder'), interview('cdc')],
  },
  {
    id: 'm7', title: 'Stream processing with Kafka Streams',
    why: 'Events now flow, so process them: state, windows and joins. Kafka Streams is a compact way to learn these ideas.',
    learn: ['KStream vs KTable and joins', 'Event time, windows, grace and suppression', 'State stores and changelog recovery'],
    buildsOn: ['m4', 'm5'],
    tasks: [read('kafka-streams', 150), lab('lab-streams', 90), ticket('tk-streams-suppression'), code('tumbling-window-sums'), code('sessionize-clicks-gap', 40), interview('streams'), { kind: 'mock', ref: 'checkpoint', minutes: 45, note: 'Kafka, CDC and streams, 6 questions' }],
  },
  {
    id: 'm8', title: 'Batch pipelines and orchestration',
    why: 'Not everything streams. Warehouse loads and backfills run as scheduled jobs that build on the data modeling milestone.',
    learn: ['DAGs, schedules and dependencies', 'Backfills and idempotent reruns', 'Partitioned incremental loads'],
    buildsOn: ['m3'],
    tasks: [read('batch-orchestration', 120), code('topo-order-pipeline-tasks'), code('merge-sorted-partitions', 40), interview('batch')],
  },
  {
    id: 'm9', title: 'Running it: Kubernetes and CI/CD',
    why: 'The services and jobs from earlier milestones run on Kubernetes and ship through a pipeline. Learn how they are deployed and rolled out.',
    learn: ['Deployments, probes, resources and autoscaling', 'Debugging a failing pod', 'CI pipelines and safe rollouts with flags'],
    buildsOn: ['m5'],
    tasks: [read('kubernetes', 180), read('cicd', 120), lab('lab-k8s', 90), ticket('tk-feature-flag-rollout'), code('fewest-hops-between-services'), interview('platform')],
  },
  {
    id: 'm10', title: 'Observability and incidents',
    why: 'Once things run on Kubernetes, you have to see them. Metrics, SLOs and alerts tell you when a CDC flow or a stream is late or broken.',
    learn: ['Metrics, logs and traces', 'SLOs, error budgets and alerts', 'Writing an incident review'],
    buildsOn: ['m9'],
    tasks: [read('observability', 150), lab('lab-observability', 90), ticket('mc-incidents', 60), code('running-median-price-ticks', 40), interview('reliability')],
  },
  {
    id: 'm11', title: 'AI data platform and security',
    why: 'An analytics agent reads the warehouse through generated SQL. Add guardrails, access control and an LLM gateway on top of what you built.',
    learn: ['How an analytics data agent works', 'SQL validation, row-level security, audit logs', 'An LLM gateway with quotas and fallbacks'],
    buildsOn: ['m3', 'm10'],
    tasks: [read('ai-data-platform', 180), read('security-governance', 120), read('llm-gateway', 120), lab('lab-ai', 90), ticket('mc-gateway', 90), ticket('inc-llm-gateway-latency'), code('lru-quote-cache', 40), interview('ai')],
  },
  {
    id: 'm12', title: 'System design: put it together',
    why: 'Design rounds join every earlier milestone into one story: source tables, CDC, streams, the warehouse and how you operate it.',
    learn: ['A 45-minute design structure', 'Capacity estimates and failure modes', 'Trade-offs you can defend'],
    buildsOn: ['m6', 'm7', 'm8', 'm10', 'm11'],
    tasks: [read('system-design', 180), ticket('mc-pipeline', 90), ticket('mc-realtime', 90), ticket('mc-agent', 90), interview('design')],
  },
  {
    id: 'm13', title: 'Interview ready',
    why: 'Last step: tell your own projects honestly, close weak spots and pass a full mock.',
    learn: ['Your project stories without overclaiming', 'Your weakest areas, retested', 'A full mock under time'],
    buildsOn: ['m12'],
    tasks: [read('project-story', 90), read('small-company-data', 90), { kind: 'revision', ref: 'queue', minutes: 120 }, { kind: 'mock', ref: 'full', minutes: 75, note: '8 questions across all areas' }],
  },
  {
    id: 'x1', title: 'Going further', optional: true,
    why: 'Useful extras with lower priority. Do them after the main path, or earlier if an interviewer is likely to ask.',
    learn: ['Reading Java and Spring code', 'Redis client resilience', 'gRPC streaming services'],
    buildsOn: ['m5', 'm7'],
    tasks: [read('java-reading', 180), read('redis-resilience', 150), ticket('tk-lettuce-redis-config'), ticket('inc-redis-failover-stale-topology'), read('grpc-streaming', 150), lab('lab-grpc', 90)],
  },
]

export const taskKey = (m: Milestone, t: PlanTask) => `${m.id}:${t.kind}:${t.ref}`

export const milestoneOfLesson = (lessonId: string) =>
  milestones.findIndex((m) => m.tasks.some((t) => t.kind === 'lesson' && t.ref === lessonId))

export function milestoneLabel(lessonId: string) {
  const i = milestoneOfLesson(lessonId)
  if (i < 0) return { text: '', to: '/' }
  const m = milestones[i]
  return { text: m.optional ? 'Extra' : `Milestone ${i + 1}`, to: `/?m=${m.id}` }
}
