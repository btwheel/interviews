import type { Tech } from '../types'

export const tech: Tech[] = [
  {
    name: 'Batch and streaming platform engineering', category: 'Data platform', priority: 'P0',
    related: ['Kafka', 'Kafka Streams', 'Workflow orchestration', 'Data warehouse'], problem: 'Move data from operational systems to analytics consumers on time, correctly, and repeatably.',
    details: 'Streaming: Kafka topics, stateful stream processing with a dedup window store and table joins. Batch: nightly jobs over large tables with keyset pagination, scheduled workflow DAGs with snapshot diffing.',
    jobRelevance: 'Core responsibility of data platform roles.', interview: 'Design a pipeline; choose batch or stream; explain failure handling and backfills.', depth: 'Deep: explain and design; implement small versions.',
  },
  {
    name: 'Transactional vs analytical vs streaming trade-offs', category: 'Data platform', priority: 'P0',
    related: ['PostgreSQL', 'Data warehouse', 'Kafka'], problem: 'Pick the right store and processing model for latency, consistency, cost and query shape.',
    details: 'OLTP row stores (PostgreSQL), OLAP columnar warehouses (raw and curated layers), streams (Kafka). Many data platforms run all three.',
    jobRelevance: 'Very likely interview topic.', interview: 'Why not run analytics on the production PostgreSQL? When is streaming worth its cost?', depth: 'Deep: must answer fluently with concrete numbers and examples.',
  },
  {
    name: 'PostgreSQL', category: 'Database', priority: 'P0',
    related: ['Debezium', 'WAL', 'pgvector', 'SQL'], problem: 'Transactional source of truth.',
    details: 'wal_level=logical and a publication for CDC, for example on an outbox table with publish = insert; rds.logical_replication on Amazon RDS. Keyset pagination instead of large OFFSET values in batch jobs.',
    jobRelevance: 'Common source database for the CDC data that feeds a platform.', interview: 'Indexes, EXPLAIN, isolation levels, WAL, logical replication slots, pagination.', depth: 'Deep for SQL, indexes, transactions, WAL basics.',
  },
  {
    name: 'SQL (analytical)', category: 'Database', priority: 'P0',
    related: ['PostgreSQL', 'Data warehouse', 'Window functions'], problem: 'Express transformations and analyses over relational data.',
    details: 'Data agents and engineers probe tables with SELECT ... LIMIT, distinct-value checks and EXPLAIN. Interview SQL usually covers joins, aggregation, CTEs, window functions, dedup.',
    jobRelevance: 'Data platform engineers build and debug models and pipelines in SQL.', interview: 'Live SQL: top-N per group, running totals, dedup latest row, gaps and islands.', depth: 'Deep: write fluently without reference.',
  },
  {
    name: 'Apache Kafka', category: 'Streaming', priority: 'P0',
    related: ['Debezium', 'Kafka Streams', 'AWS MSK', 'Outbox'], problem: 'Durable, ordered, replayable event log decoupling producers from consumers.',
    details: 'Run a local cluster with 3 brokers to practise. Production options include self-managed clusters and managed services such as AWS MSK.',
    jobRelevance: 'Core streaming substrate of many data platforms.', interview: 'Partitions and ordering, consumer groups, offsets, rebalance, lag, acks, ISR, idempotent producer.', depth: 'Deep: internals at partition/offset/replication level; write producer and consumer.',
  },
  {
    name: 'Kafka Streams', category: 'Streaming', priority: 'P0',
    related: ['Kafka', 'State stores', 'RocksDB', 'Testcontainers'], problem: 'Stateful stream processing (dedup, join, aggregate) inside a plain Java service.',
    details: 'Built-in suppress() relies on stream time and needs new events to advance; a wall-clock punctuator avoids that. selectKey causes repartition topics; tasks follow partitions and spread across threads.',
    jobRelevance: 'Common choice for stream processing inside JVM services.', interview: 'KStream vs KTable, windowing, event time vs wall-clock time, suppression, state store recovery via changelog.', depth: 'Solid conceptual + read code; build one small topology.',
  },
  {
    name: 'Debezium (PostgreSQL connector, Outbox EventRouter)', category: 'CDC', priority: 'P0',
    related: ['PostgreSQL WAL', 'Kafka Connect', 'AWS MSK Connect', 'Outbox'], problem: 'Publish database changes to Kafka without dual writes.',
    details: 'Runs on Kafka Connect, for example MSK Connect. Settings such as tombstones.on.delete matter for outbox tables. The guarantee is at-least-once, so consumers dedup on an idempotency key.',
    jobRelevance: 'Primary ingestion path from services to the platform.', interview: 'How CDC reads the WAL, replication slots, what happens on connector restart, snapshotting, schema change.', depth: 'Deep: configure, explain guarantees, debug.',
  },
  {
    name: 'Transactional outbox pattern', category: 'CDC', priority: 'P0',
    related: ['Debezium', 'Idempotent consumer', 'Kafka'], problem: 'Dual-write problem: DB commit and broker publish cannot be atomic.',
    details: 'Business row + outbox row in one transaction; relay publishes afterwards. Consumers dedup with a processed-events table, a Redis key or an idempotency key header.',
    jobRelevance: 'Explains how data reaches the platform consistently.', interview: 'Why outbox? Polling vs CDC relay? Which guarantee do you get?', depth: 'Deep.',
  },
  {
    name: 'Delivery semantics and idempotency', category: 'Distributed systems', priority: 'P0',
    related: ['Outbox', 'Kafka', 'Redis'], problem: 'Retries create duplicates; crashes create gaps.',
    details: 'At-most-once, at-least-once, effectively-once = at-least-once + idempotent processing (or Kafka transactions inside Kafka). A CDC pipeline is often wrongly described as exactly-once.',
    jobRelevance: 'Data correctness and reliability depend on it.', interview: 'Explain exactly-once honestly; design an idempotent consumer writing to PostgreSQL.', depth: 'Deep.',
  },
  {
    name: 'Data warehouse with raw and curated layers (ELT)', category: 'Data platform', priority: 'P0',
    related: ['SQL', 'Data modeling', 'OpenMetadata', 'BigQuery'], problem: 'Central, modeled, queryable history for analytics and agents.',
    details: 'Raw data is loaded first, then modeled into curated tables with SQL. Common products include BigQuery, Snowflake and Redshift.',
    jobRelevance: 'A central part of what data platform roles own.', interview: 'ETL vs ELT, layering, facts and dimensions, SCD, backfills, freshness.', depth: 'Deep on concepts; product-agnostic.',
  },
  {
    name: 'Google BigQuery', category: 'Data platform', priority: 'P2',
    related: ['Data warehouse', 'Kafka Streams'], problem: 'Serverless columnar analytics storage.',
    details: 'Stores analytics tables and event data. Partitioning and clustering control scan cost. Streaming data can arrive through connectors or loader jobs.',
    jobRelevance: 'Possible part of the cloud data stack.', interview: 'Columnar storage, partitioning and clustering, cost per bytes scanned.', depth: 'Conceptual.',
  },
  {
    name: 'OpenMetadata (metadata catalog, lineage)', category: 'Data governance', priority: 'P1',
    related: ['Data lineage', 'AI agent data platform', 'Embeddings'], problem: 'Make datasets discoverable and trustworthy; base for agent context.',
    details: 'Scheduled DAG turns each table entity into one document, embeds it, upserts into a vector index, re-embedding only changed tables.',
    jobRelevance: 'Platforms for AI agents need a catalog to find and understand data.', interview: 'Why a catalog? How would you keep metadata fresh? What is lineage used for?', depth: 'Architectural; know data model (entities, lineage edges, owners).',
  },
  {
    name: 'Workflow orchestration (DAG scheduler)', category: 'Data platform', priority: 'P1',
    related: ['Batch processing', 'Backfills'], problem: 'Schedule, retry and order dependent batch tasks.',
    details: 'Apache Airflow is the common industry example.', jobRelevance: 'Batch platform operations.', interview: 'Idempotent tasks, retries, backfills, sensors vs event triggers.', depth: 'Conceptual + one small DAG.',
  },
  {
    name: 'AI agent data platform', category: 'AI infrastructure', priority: 'P0',
    related: ['OpenMetadata', 'LiteLLM', 'pgvector', 'MCP', 'Langfuse'], problem: 'Let people query company data in natural language safely and correctly.',
    details: 'Read-only role-scoped warehouse connections; sensitive schemas excluded; every query logged and attributed; structured error messages for the model; offline evaluation of context retrieval and answer accuracy.',
    jobRelevance: 'Data platform roles increasingly build the foundation that agents use to query data and store knowledge.', interview: 'Design text-to-SQL safely; retrieval for schema; evaluation; permission enforcement outside the prompt.', depth: 'Deep architectural; small implementation.',
  },
  {
    name: 'Embeddings and vector search (pgvector)', category: 'AI infrastructure', priority: 'P1',
    related: ['PostgreSQL', 'RAG', 'AI agent data platform'], problem: 'Retrieve semantically relevant context for LLMs.',
    details: 'An agent can retrieve the top-k memories by cosine similarity combined with source trust, lifecycle and recency.',
    jobRelevance: 'Agent knowledge storage is in scope.', interview: 'How does ANN search work (HNSW/IVFFlat)? Why hybrid scoring?', depth: 'Conceptual + one pgvector query.',
  },
  {
    name: 'MCP (Model Context Protocol)', category: 'AI infrastructure', priority: 'P2',
    related: ['AI agent data platform', 'LiteLLM'], problem: 'Standard interface for exposing tools and data to agents.', details: 'Servers expose typed tools and resources to agents. Permissions and audit belong on the server side.',
    jobRelevance: 'Agent platform plumbing.', interview: 'How would you expose the warehouse to agents safely via MCP?', depth: 'Conceptual.',
  },
  {
    name: 'LiteLLM gateway', category: 'AI infrastructure', priority: 'P1',
    related: ['Kubernetes', 'KEDA', 'Prometheus', 'Vault'], problem: 'Control cost, quotas, routing and observability of LLM usage.',
    details: 'Virtual keys, budgets and model routing. Scale on request concurrency rather than CPU, for example with KEDA, and set a PDB, a readiness probe and a long ingress idle timeout for streaming.',
    jobRelevance: 'Shows the platform-operations side of AI infrastructure.', interview: 'Why was CPU autoscaling wrong here? How would you load test a proxy?', depth: 'Architectural; reproduce the scaling argument.',
  },
  {
    name: 'Kubernetes (Deployments, Services, probes, resources, PDB)', category: 'Infrastructure', priority: 'P0',
    related: ['Helm', 'ArgoCD', 'KEDA', 'Vault'], problem: 'Run and scale containerized services reliably.',
    details: 'Operational level: pods, deployments, services, probes, requests/limits, QoS, HPA/KEDA, PDB, rolling updates, ConfigMap/Secret.',
    jobRelevance: 'Commonly required for platform roles.', interview: 'Debug CrashLoopBackOff; liveness vs readiness; why requests = limits; rollout strategy.', depth: 'Operational: write manifests, debug pods. Skip cluster administration.',
  },
  {
    name: 'Helm + ArgoCD (GitOps)', category: 'Infrastructure', priority: 'P1',
    related: ['Kubernetes', 'CI/CD'], problem: 'Declarative, reviewable deployments per environment.', details: 'Charts or manifests live in Git; ArgoCD syncs each environment from them.',
    jobRelevance: 'Platform roles often own CI/CD workflow design.', interview: 'Explain GitOps; how do you promote a change from staging to production?', depth: 'Conceptual + read values files.',
  },
  {
    name: 'HashiCorp Vault + Kubernetes Secrets', category: 'Security', priority: 'P1',
    related: ['Kubernetes', 'AWS Secrets Manager'], problem: 'Keep credentials out of code and Git.', details: 'Vault supports a Kubernetes auth method. Cloud secret stores such as AWS Secrets Manager can hold database credentials.',
    jobRelevance: 'Secure defaults are expected of a shared platform.', interview: 'How do secrets reach a pod? How do you rotate them?', depth: 'Conceptual.',
  },
  {
    name: 'KEDA (event-driven autoscaling)', category: 'Infrastructure', priority: 'P1',
    related: ['Kubernetes', 'Prometheus', 'Kafka consumer lag'], problem: 'Scale on the real bottleneck metric instead of CPU.',
    details: 'The same idea applies to Kafka consumers with the KEDA Kafka scaler on lag.',
    jobRelevance: 'Efficiency and uptime targets.', interview: 'What metric would you scale a Kafka consumer on, and what is the upper bound?', depth: 'Conceptual + read ScaledObject.',
  },
  {
    name: 'Prometheus + Grafana', category: 'Observability', priority: 'P0',
    related: ['SLI/SLO', 'Alerting', 'KEDA'], problem: 'Know when the platform is unhealthy before users do.',
    details: 'Counter vs gauge vs histogram, PromQL rate/histogram_quantile, per-pod scraping lesson.',
    jobRelevance: 'Uptime targets and incident prevention depend on observability.', interview: 'Which metrics for a pipeline? Write PromQL for consumer lag or p95 latency. Alert on symptoms.', depth: 'Deep: instrument code, write PromQL and alerts.',
  },
  {
    name: 'SLI/SLO, incident management, postmortems', category: 'Reliability', priority: 'P0',
    related: ['Prometheus', 'Alerting'], problem: 'Turn reliability goals into measurable targets and learning loops.',
    details: '99% over 90 days = 21.6 hours error budget. Blameless postmortems, action items that prevent recurrence.',
    jobRelevance: 'Reliability work is often how platform teams are measured.', interview: 'Define SLIs for a pipeline (freshness, completeness, correctness). How do you prevent repeat incidents?', depth: 'Deep.',
  },
  {
    name: 'Access control, audit logging, secure defaults', category: 'Security', priority: 'P1',
    related: ['Vault', 'AI agent data platform', 'PostgreSQL roles'], problem: 'Protect financial and personal data in a shared platform.',
    details: 'RBAC, least privilege, row/column-level security, PII masking, audit trails.', jobRelevance: 'Expected wherever the platform holds sensitive data.', interview: 'How do you give analysts and agents access without leaking PII?', depth: 'Solid conceptual + PostgreSQL GRANT/RLS practice.',
  },
  {
    name: 'CI/CD and version control', category: 'Delivery', priority: 'P1',
    related: ['Helm + ArgoCD', 'Testcontainers'], problem: 'Ship changes safely and repeatably.', details: 'Build, test, image, deploy via GitOps; data-specific checks (schema, data tests).',
    jobRelevance: 'A standard competency.', interview: 'Design CI/CD for a pipeline repo; how do you test a Kafka consumer in CI?', depth: 'Practical: write one workflow.',
  },
  {
    name: 'Java + Spring Boot', category: 'Backend', priority: 'P1',
    related: ['Kafka Streams', 'Lettuce', 'Spring gRPC'], problem: 'Widely used backend runtime for data platform services.',
    details: 'Many Kafka and streaming services run on the JVM. Check which languages a team uses.',
    jobRelevance: 'Likely language of platform code you will read; interview language can often be your choice.', interview: 'Read and reason about Java snippets; virtual threads; Spring Kafka listener basics.', depth: 'Reading fluency + small labs. Do not learn deep Spring internals.',
  },
  {
    name: 'Redis (Lettuce client, Pub/Sub, cache)', category: 'Backend', priority: 'P2',
    related: ['Timeouts', 'Backoff', 'Idempotency'], problem: 'Low-latency shared state and messaging.',
    details: 'Topology refresh, TCP_USER_TIMEOUT, command timeouts, full-jitter reconnect.', jobRelevance: 'Supporting; good resilience example.', interview: 'What happens to clients during a Redis failover? Why add jitter?', depth: 'Conceptual; resilience ideas transfer.',
  },
  {
    name: 'Timeouts, retries, backoff, circuit breakers', category: 'Distributed systems', priority: 'P0',
    related: ['Redis', 'gRPC', 'Kafka consumers'], problem: 'Partial failures in distributed systems.', details: 'Timeout budgets, retry storms, jitter, bulkheads, DLQ.',
    jobRelevance: 'Resilient platform goal.', interview: 'Design retry policy for a consumer calling a flaky API.', depth: 'Deep.',
  },
  {
    name: 'gRPC, HTTP/2, Protocol Buffers', category: 'Backend', priority: 'P2',
    related: ['Spring gRPC', 'Netty', 'Load balancer'], problem: 'Typed, efficient service-to-service and mobile streaming.',
    details: 'Some load balancers ignore gRPC keepalive, so services add an application-level ping. Cursor-based resume.', jobRelevance: 'Not data-platform core; possible general backend question.', interview: 'REST vs gRPC; schema evolution in protobuf; streaming keepalive behind LBs.', depth: 'Conceptual + small lab only in extended plan.',
  },
  {
    name: 'AWS MSK / MSK Connect / S3 / IAM / CloudWatch', category: 'Cloud', priority: 'P1',
    related: ['Kafka', 'Debezium', 'Kubernetes'], problem: 'Managed Kafka and connectors.', details: 'MSK runs Kafka, MSK Connect runs connectors, S3 holds plugins and data, IAM controls access.',
    jobRelevance: 'Cloud data stacks are a common requirement.', interview: 'Managed vs self-hosted Kafka Connect trade-offs.', depth: 'Conceptual.',
  },
  {
    name: 'Langfuse', category: 'AI infrastructure', priority: 'P2',
    related: ['AI agent data platform', 'LiteLLM'], problem: 'LLM observability.', details: 'Prompt versions cached in memory per container restart.',
    jobRelevance: 'Agent platform tooling.', interview: 'How do you trace and evaluate agent behaviour?', depth: 'Conceptual.',
  },
  {
    name: 'Testcontainers / integration testing', category: 'Delivery', priority: 'P1',
    related: ['CI/CD', 'Kafka Streams'], problem: 'Test real infrastructure behaviour.', details: 'Fake backends isolate the system under test.',
    jobRelevance: 'Ship fast but clean.', interview: 'How do you test a pipeline end to end?', depth: 'Practical.',
  },
]
