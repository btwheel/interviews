import type { Lab } from '../types'

export const labsPart3: Lab[] = [
  {
    id: 'lab-observability',
    title: 'Prometheus, Grafana, RED metrics, consumer lag and a 99% SLO burn-rate alert',
    roadmap: 'observability',
    objective: 'Expose Micrometer metrics from the outbox service, scrape them with Prometheus, chart RED metrics and consumer lag in Grafana, and write a 30-day 99% SLO with multi-window burn-rate alerts.',
    why: 'A platform team might target more than 99% uptime over a rolling 90-day period. An SLO turns that into an error budget. A burn-rate alert pages on the speed the budget is spent, not on single spikes.',
    prerequisites: [
      'The lab-backend service running with Spring Boot 3.3.0',
      'The lab-kafka broker running (lab-kafka folder)',
      'Docker, and the kafka_exporter binary from its GitHub releases (project danielqsj/kafka_exporter)',
    ],
    starter: [
      {
        path: 'docker-compose.yml',
        lang: 'yaml',
        code: `services:
  prometheus:
    image: prom/prometheus:v2.54.1
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --web.enable-lifecycle
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./alerts.yml:/etc/prometheus/alerts.yml:ro
    extra_hosts:
      - "host.docker.internal:host-gateway"

  grafana:
    image: grafana/grafana:11.1.0
    ports:
      - "3000:3000"
    environment:
      GF_AUTH_ANONYMOUS_ENABLED: "true"
      GF_AUTH_ANONYMOUS_ORG_ROLE: Admin
    volumes:
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
`,
      },
      {
        path: 'prometheus.yml',
        lang: 'yaml',
        code: `global:
  scrape_interval: 15s

rule_files:
  - /etc/prometheus/alerts.yml

scrape_configs:
  - job_name: outbox-service
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ["host.docker.internal:8080"]

  - job_name: kafka
    static_configs:
      - targets: ["host.docker.internal:9308"]
`,
      },
      {
        path: 'alerts.yml',
        lang: 'yaml',
        code: `groups:
  - name: outbox-slo
    rules:
      - record: job:http_errors:ratio_rate5m
        expr: sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m])) / sum(rate(http_server_requests_seconds_count[5m]))
      - record: job:http_errors:ratio_rate30m
        expr: sum(rate(http_server_requests_seconds_count{status=~"5.."}[30m])) / sum(rate(http_server_requests_seconds_count[30m]))
      - record: job:http_errors:ratio_rate1h
        expr: sum(rate(http_server_requests_seconds_count{status=~"5.."}[1h])) / sum(rate(http_server_requests_seconds_count[1h]))
      - record: job:http_errors:ratio_rate6h
        expr: sum(rate(http_server_requests_seconds_count{status=~"5.."}[6h])) / sum(rate(http_server_requests_seconds_count[6h]))
      - alert: OutboxApiFastBurn
        expr: job:http_errors:ratio_rate1h > (14.4 * 0.01) and job:http_errors:ratio_rate5m > (14.4 * 0.01)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "Error budget burning 14.4x (2 percent of a 30-day budget per hour)"
      - alert: OutboxApiSlowBurn
        expr: job:http_errors:ratio_rate6h > (6 * 0.01) and job:http_errors:ratio_rate30m > (6 * 0.01)
        for: 15m
        labels:
          severity: ticket
        annotations:
          summary: "Error budget burning 6x (5 percent of a 30-day budget in 6 hours)"
  - name: outbox-lag
    rules:
      - alert: LedgerConsumerLagHigh
        expr: sum(kafka_consumergroup_lag{consumergroup="ledger"}) > 1000
        for: 10m
        labels:
          severity: ticket
        annotations:
          summary: "Consumer group ledger is more than 1000 messages behind"
`,
      },
      {
        path: 'grafana/provisioning/datasources/prometheus.yml',
        lang: 'yaml',
        code: `apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
`,
      },
      {
        path: 'observability.properties',
        lang: 'properties',
        code: `management.endpoints.web.exposure.include=health,prometheus
management.endpoint.health.probes.enabled=true
management.metrics.tags.application=outbox-service
management.metrics.distribution.percentiles-histogram.http.server.requests=true
`,
      },
      {
        path: 'dependencies.xml',
        lang: 'xml',
        code: `<!-- Add these two dependencies to the lab-backend pom.xml, inside <dependencies>.
     Versions come from the Spring Boot 3.3.0 parent. -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
  <groupId>io.micrometer</groupId>
  <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
`,
      },
      {
        path: 'src/main/java/lab/outbox/OutboxMetrics.java',
        lang: 'java',
        code: `package lab.outbox;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import org.springframework.stereotype.Component;

@Component
public class OutboxMetrics {
    private final MeterRegistry registry;
    private final Counter ok;
    private final Counter failed;
    private final Timer publishTime;

    public OutboxMetrics(MeterRegistry registry) {
        this.registry = registry;
        this.ok = Counter.builder("outbox.publish").tag("result", "ok").register(registry);
        this.failed = Counter.builder("outbox.publish").tag("result", "failed").register(registry);
        this.publishTime = Timer.builder("outbox.publish.duration").publishPercentileHistogram().register(registry);
    }

    public Timer.Sample start() {
        return Timer.start(registry);
    }

    public void stop(Timer.Sample sample, boolean success) {
        sample.stop(publishTime);
        (success ? ok : failed).increment();
    }
}
`,
      },
    ],
    requirements: [
      'Use the Prometheus endpoint from Spring Boot actuator (/actuator/prometheus). Do not add a second metrics library.',
      'RED for the HTTP API: rate, errors (5xx), duration p95 per uri. Use the built-in http_server_requests_seconds metrics.',
      'Consumer lag comes from kafka_exporter, not from application code.',
      'The SLO is 99% good over 30 days. The burn-rate alerts use the 14.4x (1 hour) and 6x (6 hours) multipliers.',
      'Wire OutboxMetrics into OutboxPoller so every publish records a result and a duration. The poller itself is written in the lab-backend solution.',
    ],
    steps: [
      '1. Add the two dependencies, the properties file import, and OutboxMetrics. Start the service.',
      '2. Start Prometheus and Grafana with docker compose. Check that the outbox-service target is UP.',
      '3. Generate traffic with a loop of POST requests. Check the RED queries in Prometheus.',
      '4. Build the RED dashboard in Grafana: rate, error ratio, p95 per uri.',
      '5. Break the database (stop Postgres), send requests, and watch the 5xx rate rise.',
      '6. Start the kafka_exporter, stop the ledger consumer, produce 5000 messages, and watch the lag rise.',
      '7. Reload the rules and check the alert states on the Prometheus rules page. Lower the threshold in a copy to see the alert fire, then restore it.',
    ],
    expected: 'Prometheus scrapes both targets. The RED queries return values after traffic. The error ratio rises while Postgres is down. The lag query grows with the backlog.',
    tests: [
      `curl -s localhost:8080/actuator/health/readiness -> {"status":"UP"}`,
      `curl -s localhost:8080/actuator/prometheus | grep '^http_server_requests_seconds_count' | head -3 -> one or more series with uri labels`,
      `for i in $(seq 1 200); do curl -s -o /dev/null -X POST "localhost:8080/orders?userId=u1&symbol=ASELS&qty=1"; done`,
      `curl -s 'localhost:9090/api/v1/query?query=sum(rate(http_server_requests_seconds_count[1m]))' -> "status":"success" and a value above 0`,
      `docker compose stop postgres (in the lab-backend folder); post 10 orders; curl -s 'localhost:9090/api/v1/query?query=sum(rate(http_server_requests_seconds_count{status="500"}[1m]))' -> value above 0`,
      `curl -X POST localhost:9090/-/reload -> HTTP 200, then localhost:9090/rules lists outbox-slo and outbox-lag with health ok`,
      `kafka_consumergroup_lag{consumergroup="ledger"} in Prometheus rises after 5000 messages are produced with no ledger consumer running`,
    ],
    done: 'The RED panels show data for the API. The 5xx ratio moves during the database outage. You can say which alert pages and which one opens a ticket, and why 14.4x over 1 hour uses 2 percent of a 30-day budget.',
    advanced: 'Change the SLO window to 90 days (more than 99% over a rolling 90 days). Recompute both multipliers and the thresholds. Add a dashboard panel for remaining error budget: 1 minus the error ratio over 30 days, divided by 0.01.',
    solution: [
      {
        path: 'src/main/java/lab/outbox/OutboxPoller.java',
        lang: 'java',
        code: `package lab.outbox;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

@Component
public class OutboxPoller {
    private final JdbcTemplate jdbc;
    private final KafkaTemplate<String, String> kafka;
    private final OutboxMetrics metrics;
    private final String topic;
    private final int batchSize;

    public OutboxPoller(JdbcTemplate jdbc, KafkaTemplate<String, String> kafka, OutboxMetrics metrics,
                        @Value("\${outbox.topic}") String topic,
                        @Value("\${outbox.batch-size}") int batchSize) {
        this.jdbc = jdbc;
        this.kafka = kafka;
        this.metrics = metrics;
        this.topic = topic;
        this.batchSize = batchSize;
    }

    @Scheduled(fixedDelayString = "\${outbox.poll-ms}")
    @Transactional
    public void poll() {
        List<Row> rows = jdbc.query(
                "SELECT id, aggregate_id, payload::text AS payload FROM outbox "
                        + "WHERE published_at IS NULL ORDER BY id LIMIT ? FOR UPDATE SKIP LOCKED",
                (rs, n) -> new Row(rs.getLong("id"), rs.getString("aggregate_id"), rs.getString("payload")),
                batchSize);
        for (Row row : rows) {
            var sample = metrics.start();
            boolean ok = false;
            try {
                publish(row);
                ok = true;
            } finally {
                metrics.stop(sample, ok);
            }
            markPublished(row.id());
        }
    }

    void publish(Row row) {
        try {
            kafka.send(topic, row.aggregateId(), row.payload()).get(10, TimeUnit.SECONDS);
        } catch (InterruptedException | ExecutionException | TimeoutException e) {
            throw new IllegalStateException("publish failed for outbox " + row.id(), e);
        }
    }

    void markPublished(long id) {
        jdbc.update("UPDATE outbox SET published_at = now() WHERE id = ?", id);
    }

    record Row(long id, String aggregateId, String payload) {}
}
`,
      },
    ],
    solutionNotes: 'RED is rate, errors and duration, and http_server_requests_seconds already has all three when the percentile histogram is on. The outbox metrics show the business path: outbox.publish with result ok or failed, and its duration. Lag is a Kafka fact, so it comes from the broker side (kafka_exporter), not from the app. A burn rate of 14.4 means the budget of a 30-day window is used up in about 2 days at that speed. Over 1 hour, 14.4 times 1 divided by 720 is 2 percent of the budget. Multi-window alerts (1 hour and 5 minutes) stop a single old spike from paging. A common production target is more than 99 percent over 90 days. The lab uses 30 days because the arithmetic is easier to check by hand.',
  },
  {
    id: 'lab-ai',
    title: 'Permission-filtered RAG over pgvector: chunks, access labels and retrieval',
    roadmap: 'ai-data-platform',
    objective: 'Build a small retrieval pipeline on Postgres with pgvector: document chunks with metadata and access groups, an ingestion script, and a retrieval query that filters rows by the caller\'s groups before ranking.',
    why: 'An internal assistant must never return a chunk the user is not allowed to read. The filter has to run inside the database query, before the model sees any text.',
    prerequisites: [
      'Python 3.11 or newer, Docker',
      'SQL basics and the vector distance operators in pgvector',
    ],
    starter: [
      {
        path: 'docker-compose.yml',
        lang: 'yaml',
        code: `services:
  db:
    image: pgvector/pgvector:pg16
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: rag
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro
`,
      },
      {
        path: 'schema.sql',
        lang: 'sql',
        code: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id              bigserial PRIMARY KEY,
  source_id       text NOT NULL,
  content         text NOT NULL,
  metadata        jsonb NOT NULL DEFAULT '{}',
  allowed_groups  text[] NOT NULL,
  embedding       vector(384) NOT NULL
);

CREATE INDEX chunks_embedding_idx ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX chunks_groups_idx ON chunks USING gin (allowed_groups);
`,
      },
      {
        path: 'requirements.txt',
        lang: 'text',
        code: `psycopg[binary]>=3.2
`,
      },
      {
        path: 'docs/access.json',
        lang: 'json',
        code: `{
  "eng-runbook.md": ["eng", "data"],
  "finance-policy.md": ["finance"],
  "hr-salary.md": ["hr"]
}
`,
      },
      {
        path: 'docs/eng-runbook.md',
        lang: 'markdown',
        code: `# Rolling back a deploy

Sample content for this lab. Not a real runbook.

Open the deploy dashboard and select the last green release. Run the rollback job with that release tag. Check the error rate for ten minutes before you close the incident.

# Database failover

Sample content for this lab. Promote the replica only after the primary is confirmed down. Record the time of promotion in the incident channel.
`,
      },
      {
        path: 'docs/finance-policy.md',
        lang: 'markdown',
        code: `# Expense approvals

Sample content for this lab. Expenses above the monthly limit need a second approver from the finance team.

# Month-end close

Sample content for this lab. The close checklist is owned by the finance team and is reviewed on the first working day of each month.
`,
      },
      {
        path: 'docs/hr-salary.md',
        lang: 'markdown',
        code: `# Salary bands

Sample content for this lab. Salary bands are reviewed once a year by the HR team. Only HR staff can see individual bands.

# Leave policy

Sample content for this lab. Annual leave accrues monthly. Unused leave is paid out at the end of the year.
`,
      },
      {
        path: 'embed.py',
        lang: 'python',
        code: `import hashlib
import math
import re

DIM = 384


def embed(text: str) -> list[float]:
    vec = [0.0] * DIM
    for tok in re.findall(r"[a-z0-9]+", text.lower()):
        h = hashlib.sha256(tok.encode()).digest()
        idx = int.from_bytes(h[:4], "big") % DIM
        sign = 1.0 if h[4] & 1 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(x * x for x in vec)) or 1.0
    return [x / norm for x in vec]


def vector_literal(v: list[float]) -> str:
    return "[" + ",".join(f"{x:.6f}" for x in v) + "]"
`,
      },
      {
        path: 'ingest.py',
        lang: 'python',
        code: `import json
import pathlib

import psycopg

from embed import embed, vector_literal

DSN = "postgresql://lab:lab@localhost:5432/rag"
DOCS = pathlib.Path("docs")


def chunks(text: str, limit: int = 400):
    buf = ""
    for para in text.split("\\n\\n"):
        para = para.strip()
        if not para:
            continue
        if buf and len(buf) + len(para) > limit:
            yield buf
            buf = ""
        buf = (buf + "\\n\\n" + para).strip()
    if buf:
        yield buf


def main():
    access = json.loads((DOCS / "access.json").read_text())
    total = 0
    with psycopg.connect(DSN) as conn:
        conn.execute("TRUNCATE chunks RESTART IDENTITY")
        for name, groups in access.items():
            for i, text in enumerate(chunks((DOCS / name).read_text())):
                conn.execute(
                    "INSERT INTO chunks (source_id, content, metadata, allowed_groups, embedding) "
                    "VALUES (%s, %s, %s, %s, %s::vector)",
                    (name, text, json.dumps({"chunk": i}), groups, vector_literal(embed(text))),
                )
                total += 1
        conn.commit()
    print(f"ingested {total} chunks")


if __name__ == "__main__":
    main()
`,
      },
      {
        path: 'retrieve.py',
        lang: 'python',
        code: `import argparse

import psycopg

from embed import embed, vector_literal

DSN = "postgresql://lab:lab@localhost:5432/rag"


def retrieve(conn, groups, question, k=3):
    # TODO (learner): one SQL statement. Filter with allowed_groups && %s::text[] in the WHERE clause,
    # then order by embedding <=> %s::vector and LIMIT %s. Return (source_id, content, score) rows.
    raise NotImplementedError("write the retrieval query")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--groups", required=True, help="comma-separated groups of the caller")
    ap.add_argument("question")
    ap.add_argument("-k", type=int, default=3)
    args = ap.parse_args()
    with psycopg.connect(DSN) as conn:
        for source, content, score in retrieve(conn, args.groups.split(","), args.question, args.k):
            print(f"{score:.3f}  {source}  {content[:70]!r}")


if __name__ == "__main__":
    main()
`,
      },
    ],
    requirements: [
      'Ingestion stores each chunk with its source, metadata and allowed groups. Access comes from docs/access.json, not from the text.',
      'The group filter is part of the SQL WHERE clause, before ORDER BY. A chunk the caller cannot read must never reach the ranking step.',
      'The embedding is a local hashing function so the lab needs no API key. Replace embed() with a real model behind a gateway later (advanced challenge).',
      'Documents in docs/ are invented sample text for the lab.',
    ],
    steps: [
      '1. docker compose up -d. Create a venv, then pip install -r requirements.txt.',
      '2. python ingest.py to load the sample documents.',
      '3. Write retrieve() in retrieve.py (see the solution for the reference query).',
      '4. Query as the eng group, then as the hr group, with the same question. Compare the sources returned.',
      '5. Query as the eng group for salary bands. Confirm that no hr-salary.md chunk is returned.',
    ],
    expected: 'ingest.py prints ingested N chunks with N greater than 3. A query as hr for salary bands returns the hr-salary.md chunk first. The same query as eng returns no row from hr-salary.md.',
    tests: [
      `docker compose exec db psql -U lab -d rag -c "SELECT extname FROM pg_extension WHERE extname = 'vector'" -> one row, vector`,
      `python ingest.py -> "ingested N chunks" with N greater than 3`,
      `python retrieve.py --groups hr "salary bands" -> the first row is hr-salary.md`,
      `python retrieve.py --groups eng "salary bands" -> no row with source hr-salary.md`,
      `python retrieve.py --groups eng "rollback a deploy" -> the first row is eng-runbook.md`,
      `python retrieve.py --groups finance "salary bands" -> no row with source hr-salary.md`,
    ],
    done: 'The permission check is a SQL predicate in the same query as the search. Every test above passes. You can explain why filtering after the top-k is wrong: a restricted chunk could take a slot that an allowed chunk should have had.',
    advanced: 'Move the group check into Postgres row-level security on chunks, reading the groups from a session setting that the application sets per request. Then remove the WHERE clause and prove that the eng query still gets the same rows. Second: add a daily diff step (new, changed and removed documents) instead of TRUNCATE, the same idea as an incremental catalog sync. Third: send the assembled context to a LiteLLM proxy with a per-team virtual key, and log the chunk ids with the request.',
    solution: [
      {
        path: 'retrieve.py',
        lang: 'python',
        code: `import argparse

import psycopg

from embed import embed, vector_literal

DSN = "postgresql://lab:lab@localhost:5432/rag"

SQL = """
SELECT source_id, content, 1 - (embedding <=> %s::vector) AS score
FROM chunks
WHERE allowed_groups && %s::text[]
ORDER BY embedding <=> %s::vector
LIMIT %s
"""


def retrieve(conn, groups, question, k=3):
    q = vector_literal(embed(question))
    return conn.execute(SQL, (q, groups, q, k)).fetchall()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--groups", required=True, help="comma-separated groups of the caller")
    ap.add_argument("question")
    ap.add_argument("-k", type=int, default=3)
    args = ap.parse_args()
    with psycopg.connect(DSN) as conn:
        for source, content, score in retrieve(conn, args.groups.split(","), args.question, args.k):
            print(f"{score:.3f}  {source}  {content[:70]!r}")


if __name__ == "__main__":
    main()
`,
      },
    ],
    solutionNotes: 'The group predicate runs in the same statement as the ranking, so restricted chunks are never candidates. Post-filtering the top k is wrong for two reasons: a restricted chunk can take a slot an allowed chunk needed, and the caller can infer that the restricted chunk exists. With an HNSW index, a WHERE filter can make the index return fewer than k rows. pgvector 0.8 and newer has iterative index scans (hnsw.iterative_scan) for this case; check the setting on the server version you run. The hashing embedding is for the lab only. It has no semantic quality, so the scores show the pipeline, not model behaviour.',
  },
  {
    id: 'lab-grpc',
    title: 'gRPC bidi chat: 5-second PING, resume cursor and exponential backoff',
    roadmap: 'grpc-streaming',
    objective: 'Build a bidirectional gRPC chat in Java 21. The server sends an application-level PING every 5 seconds. The client tracks the last sequence number it saw, reconnects with exponential backoff, and resumes from that cursor.',
    why: 'Load balancers close idle connections, and gRPC keepalive may not stop that. The fix is an app-level heartbeat and a cursor so a reconnect loses no messages. Resume only works while the server still has the messages, which is the limit this lab shows.',
    prerequisites: [
      'Java 21, Maven 3.9',
      'Protobuf basics: messages, oneof, streaming RPC',
      'Basic understanding of exponential backoff with jitter',
    ],
    starter: [
      {
        path: 'src/main/proto/chat.proto',
        lang: 'proto',
        code: `syntax = "proto3";

package chat.v1;

option java_multiple_files = true;
option java_package = "lab.chat.v1";
option java_outer_classname = "ChatProto";

service ChatService {
  rpc Converse(stream ClientFrame) returns (stream ServerFrame);
}

message ClientFrame {
  oneof body {
    Hello hello = 1;
    SendMessage send = 2;
    Pong pong = 3;
  }
}

message ServerFrame {
  oneof body {
    Ping ping = 1;
    ChatMessage message = 2;
  }
}

message Hello {
  string user_id = 1;
  uint64 resume_after = 2;
}

message SendMessage {
  string text = 1;
}

message Pong {}

message Ping {}

message ChatMessage {
  uint64 seq = 1;
  string author = 2;
  string text = 3;
}
`,
      },
      {
        path: 'pom.xml',
        lang: 'xml',
        code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId>
  <artifactId>chat-grpc-lab</artifactId>
  <version>1.0.0</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <grpc.version>1.68.1</grpc.version>
    <protobuf.version>3.25.5</protobuf.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>io.grpc</groupId>
      <artifactId>grpc-netty-shaded</artifactId>
      <version>\${grpc.version}</version>
    </dependency>
    <dependency>
      <groupId>io.grpc</groupId>
      <artifactId>grpc-protobuf</artifactId>
      <version>\${grpc.version}</version>
    </dependency>
    <dependency>
      <groupId>io.grpc</groupId>
      <artifactId>grpc-stub</artifactId>
      <version>\${grpc.version}</version>
    </dependency>
    <dependency>
      <groupId>com.google.protobuf</groupId>
      <artifactId>protobuf-java</artifactId>
      <version>\${protobuf.version}</version>
    </dependency>
    <dependency>
      <groupId>org.apache.tomcat</groupId>
      <artifactId>annotations-api</artifactId>
      <version>6.0.53</version>
    </dependency>
  </dependencies>
  <build>
    <extensions>
      <extension>
        <groupId>kr.motd.maven</groupId>
        <artifactId>os-maven-plugin</artifactId>
        <version>1.7.1</version>
      </extension>
    </extensions>
    <plugins>
      <plugin>
        <groupId>org.xolstice.maven.plugins</groupId>
        <artifactId>protobuf-maven-plugin</artifactId>
        <version>0.6.1</version>
        <configuration>
          <protocArtifact>com.google.protobuf:protoc:\${protobuf.version}:exe:\${os.detected.classifier}</protocArtifact>
          <pluginId>grpc-java</pluginId>
          <pluginArtifact>io.grpc:protoc-gen-grpc-java:\${grpc.version}:exe:\${os.detected.classifier}</pluginArtifact>
        </configuration>
        <executions>
          <execution>
            <goals>
              <goal>compile</goal>
              <goal>compile-custom</goal>
            </goals>
          </execution>
        </executions>
      </plugin>
    </plugins>
  </build>
</project>
`,
      },
      {
        path: 'src/main/java/lab/chat/ChatServer.java',
        lang: 'java',
        code: `package lab.chat;

import io.grpc.Server;
import io.grpc.ServerBuilder;
import io.grpc.stub.StreamObserver;
import lab.chat.v1.ChatMessage;
import lab.chat.v1.ChatServiceGrpc;
import lab.chat.v1.ClientFrame;
import lab.chat.v1.Ping;
import lab.chat.v1.ServerFrame;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

public class ChatServer extends ChatServiceGrpc.ChatServiceImplBase {
    private final Object lock = new Object();
    private final List<ChatMessage> log = new ArrayList<>();
    private final List<StreamObserver<ServerFrame>> live = new ArrayList<>();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2);
    private long nextSeq = 1;

    @Override
    public StreamObserver<ClientFrame> converse(StreamObserver<ServerFrame> out) {
        ScheduledFuture<?> pinger = scheduler.scheduleAtFixedRate(() -> {
            synchronized (lock) {
                out.onNext(ServerFrame.newBuilder().setPing(Ping.getDefaultInstance()).build());
            }
        }, 5, 5, TimeUnit.SECONDS);
        return new StreamObserver<>() {
            private String user = "anonymous";

            @Override
            public void onNext(ClientFrame f) {
                synchronized (lock) {
                    switch (f.getBodyCase()) {
                        case HELLO -> {
                            user = f.getHello().getUserId();
                            for (ChatMessage m : replaySince(f.getHello().getResumeAfter())) {
                                out.onNext(frame(m));
                            }
                            live.add(out);
                        }
                        case SEND -> {
                            ChatMessage m = ChatMessage.newBuilder().setSeq(nextSeq++).setAuthor(user)
                                    .setText(f.getSend().getText()).build();
                            log.add(m);
                            for (StreamObserver<ServerFrame> o : live) o.onNext(frame(m));
                        }
                        default -> { }
                    }
                }
            }

            @Override
            public void onError(Throwable t) {
                close();
            }

            @Override
            public void onCompleted() {
                close();
            }

            private void close() {
                pinger.cancel(false);
                synchronized (lock) {
                    live.remove(out);
                }
            }
        };
    }

    List<ChatMessage> replaySince(long cursor) {
        throw new UnsupportedOperationException("TODO: return logged messages with seq greater than cursor, in order");
    }

    private static ServerFrame frame(ChatMessage m) {
        return ServerFrame.newBuilder().setMessage(m).build();
    }

    public static void main(String[] args) throws Exception {
        Server server = ServerBuilder.forPort(8090).addService(new ChatServer()).build().start();
        System.out.println("listening on 8090");
        server.awaitTermination();
    }
}
`,
      },
      {
        path: 'src/main/java/lab/chat/ChatClient.java',
        lang: 'java',
        code: `package lab.chat;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.stub.ClientCallStreamObserver;
import io.grpc.stub.ClientResponseObserver;
import lab.chat.v1.ChatServiceGrpc;
import lab.chat.v1.ClientFrame;
import lab.chat.v1.Hello;
import lab.chat.v1.Pong;
import lab.chat.v1.SendMessage;
import lab.chat.v1.ServerFrame;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;

public class ChatClient {
    static final long SILENCE_LIMIT_MS = 15_000;
    static final long MAX_BACKOFF_MS = 10_000;

    private final ManagedChannel channel;
    private final String user;
    private final ScheduledExecutorService timer = Executors.newScheduledThreadPool(1);
    private final AtomicLong cursor = new AtomicLong();
    private final AtomicLong attempt = new AtomicLong();
    private volatile long lastFrameAt = System.currentTimeMillis();
    private volatile ClientCallStreamObserver<ClientFrame> call;

    public ChatClient(String user, String host, int port) {
        this.user = user;
        this.channel = ManagedChannelBuilder.forAddress(host, port).usePlaintext().build();
    }

    public void start() {
        connect();
        timer.scheduleAtFixedRate(this::checkSilence, 1, 1, TimeUnit.SECONDS);
    }

    public void say(String text) {
        write(ClientFrame.newBuilder().setSend(SendMessage.newBuilder().setText(text)).build());
    }

    private synchronized void write(ClientFrame f) {
        try {
            if (call != null) call.onNext(f);
        } catch (IllegalStateException e) {
            System.out.println("not sent, reconnecting: " + e.getMessage());
        }
    }

    private void connect() {
        lastFrameAt = System.currentTimeMillis();
        ChatServiceGrpc.ChatServiceStub stub = ChatServiceGrpc.newStub(channel);
        stub.converse(new ClientResponseObserver<ClientFrame, ServerFrame>() {
            @Override
            public void beforeStart(ClientCallStreamObserver<ClientFrame> requestStream) {
                call = requestStream;
            }

            @Override
            public void onNext(ServerFrame f) {
                lastFrameAt = System.currentTimeMillis();
                attempt.set(0);
                switch (f.getBodyCase()) {
                    case PING -> {
                        System.out.println("ping");
                        write(ClientFrame.newBuilder().setPong(Pong.getDefaultInstance()).build());
                    }
                    case MESSAGE -> {
                        cursor.accumulateAndGet(f.getMessage().getSeq(), Math::max);
                        System.out.println(f.getMessage().getSeq() + " " + f.getMessage().getAuthor()
                                + ": " + f.getMessage().getText());
                    }
                    default -> { }
                }
            }

            @Override
            public void onError(Throwable t) {
                System.out.println("stream closed: " + t.getMessage());
                scheduleReconnect();
            }

            @Override
            public void onCompleted() {
                scheduleReconnect();
            }
        });
        write(ClientFrame.newBuilder().setHello(
                Hello.newBuilder().setUserId(user).setResumeAfter(cursor.get())).build());
    }

    private void scheduleReconnect() {
        long n = attempt.incrementAndGet();
        long delay = nextBackoffMillis(n);
        System.out.println("reconnecting in " + delay + " ms (attempt " + n + ", resume after " + cursor.get() + ")");
        timer.schedule(this::connect, delay, TimeUnit.MILLISECONDS);
    }

    private void checkSilence() {
        ClientCallStreamObserver<ClientFrame> c = call;
        if (c != null && System.currentTimeMillis() - lastFrameAt > SILENCE_LIMIT_MS) {
            c.cancel("no ping for 15 s", null);
            lastFrameAt = System.currentTimeMillis();
        }
    }

    static long nextBackoffMillis(long attempt) {
        throw new UnsupportedOperationException("TODO: exponential backoff from 200 ms, capped at MAX_BACKOFF_MS, with jitter");
    }

    public static void main(String[] args) throws Exception {
        ChatClient client = new ChatClient(args[0], "localhost", 8090);
        client.start();
        try (BufferedReader in = new BufferedReader(new InputStreamReader(System.in))) {
            for (String line; (line = in.readLine()) != null; ) {
                client.say(line);
            }
        }
        System.exit(0);
    }
}
`,
      },
    ],
    requirements: [
      'Use the proto as given. Do not change field numbers after you have run the lab.',
      'The server sends a Ping every 5 seconds on each stream. The client answers with Pong.',
      'The client records the highest seq it has seen. On reconnect it sends Hello with resume_after set to that value.',
      'Backoff starts at 200 ms, doubles per attempt, is capped at 10 seconds, and has jitter. A successful frame resets the attempt count.',
      'Implement replaySince on the server and nextBackoffMillis on the client. The solution shows both.',
    ],
    steps: [
      '1. mvn -q compile generates the gRPC classes from the proto.',
      '2. Implement replaySince and nextBackoffMillis. Then start the server.',
      '3. Start two clients, alice and bob. Send messages both ways.',
      '4. Stop the server and watch the clients back off. Restart it quickly and watch them resume.',
      '5. Restart the server again after a longer wait, and compare what the clients receive. Explain the difference.',
    ],
    expected: 'The client prints ping every 5 seconds. Messages from one client appear in the other with their sequence number. After a server stop, the client prints increasing backoff delays and then reconnects.',
    tests: [
      'mvn -q compile -> exit 0, generated classes under target/generated-sources',
      'mvn -q exec:java -Dexec.mainClass=lab.chat.ChatServer -> "listening on 8090"',
      'mvn -q exec:java -Dexec.mainClass=lab.chat.ChatClient -Dexec.args=alice (type "hello") -> "1 alice: hello" printed by alice',
      'A second client bob sends "hi" -> alice prints "2 bob: hi"',
      'Every 5 seconds each client prints "ping"',
      'Stop the server with Ctrl+C -> each client prints "stream closed" and "reconnecting in N ms (attempt 1, resume after 2)". Next attempts have a larger upper bound on N.',
      'Restart the server within a few seconds -> the clients print a reconnect and continue. A new message from bob is printed by alice with a sequence number that starts at 1 again, because the server log was in memory and is lost on restart.',
    ],
    done: 'The ping and the reconnect work as described. You can explain why the sequence number is the cursor, why the server must keep the log to resume, and why the restart test loses history. You can say why the heartbeat exists when gRPC has keepalive.',
    advanced: 'Persist the server log (a Postgres table keyed by seq, or a Kafka topic) so a restart keeps the history and the cursor still works. Then add a second server instance and forward messages between instances with an in-process bus, for example with Redis Pub/Sub. Measure what a client sees when its connection moves to the other instance.',
    solution: [
      {
        path: 'src/main/java/lab/chat/ChatServer.java',
        lang: 'java',
        code: `package lab.chat;

import io.grpc.Server;
import io.grpc.ServerBuilder;
import io.grpc.stub.StreamObserver;
import lab.chat.v1.ChatMessage;
import lab.chat.v1.ChatServiceGrpc;
import lab.chat.v1.ClientFrame;
import lab.chat.v1.Ping;
import lab.chat.v1.ServerFrame;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

public class ChatServer extends ChatServiceGrpc.ChatServiceImplBase {
    private final Object lock = new Object();
    private final List<ChatMessage> log = new ArrayList<>();
    private final List<StreamObserver<ServerFrame>> live = new ArrayList<>();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2);
    private long nextSeq = 1;

    @Override
    public StreamObserver<ClientFrame> converse(StreamObserver<ServerFrame> out) {
        ScheduledFuture<?> pinger = scheduler.scheduleAtFixedRate(() -> {
            synchronized (lock) {
                out.onNext(ServerFrame.newBuilder().setPing(Ping.getDefaultInstance()).build());
            }
        }, 5, 5, TimeUnit.SECONDS);
        return new StreamObserver<>() {
            private String user = "anonymous";

            @Override
            public void onNext(ClientFrame f) {
                synchronized (lock) {
                    switch (f.getBodyCase()) {
                        case HELLO -> {
                            user = f.getHello().getUserId();
                            for (ChatMessage m : replaySince(f.getHello().getResumeAfter())) {
                                out.onNext(frame(m));
                            }
                            live.add(out);
                        }
                        case SEND -> {
                            ChatMessage m = ChatMessage.newBuilder().setSeq(nextSeq++).setAuthor(user)
                                    .setText(f.getSend().getText()).build();
                            log.add(m);
                            for (StreamObserver<ServerFrame> o : live) o.onNext(frame(m));
                        }
                        default -> { }
                    }
                }
            }

            @Override
            public void onError(Throwable t) {
                close();
            }

            @Override
            public void onCompleted() {
                close();
            }

            private void close() {
                pinger.cancel(false);
                synchronized (lock) {
                    live.remove(out);
                }
            }
        };
    }

    List<ChatMessage> replaySince(long cursor) {
        List<ChatMessage> missed = new ArrayList<>();
        for (ChatMessage m : log) {
            if (m.getSeq() > cursor) missed.add(m);
        }
        return missed;
    }

    private static ServerFrame frame(ChatMessage m) {
        return ServerFrame.newBuilder().setMessage(m).build();
    }

    public static void main(String[] args) throws Exception {
        Server server = ServerBuilder.forPort(8090).addService(new ChatServer()).build().start();
        System.out.println("listening on 8090");
        server.awaitTermination();
    }
}
`,
      },
      {
        path: 'src/main/java/lab/chat/ChatClient.java',
        lang: 'java',
        code: `package lab.chat;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.stub.ClientCallStreamObserver;
import io.grpc.stub.ClientResponseObserver;
import lab.chat.v1.ChatServiceGrpc;
import lab.chat.v1.ClientFrame;
import lab.chat.v1.Hello;
import lab.chat.v1.Pong;
import lab.chat.v1.SendMessage;
import lab.chat.v1.ServerFrame;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;

public class ChatClient {
    static final long SILENCE_LIMIT_MS = 15_000;
    static final long MAX_BACKOFF_MS = 10_000;

    private final ManagedChannel channel;
    private final String user;
    private final ScheduledExecutorService timer = Executors.newScheduledThreadPool(1);
    private final AtomicLong cursor = new AtomicLong();
    private final AtomicLong attempt = new AtomicLong();
    private volatile long lastFrameAt = System.currentTimeMillis();
    private volatile ClientCallStreamObserver<ClientFrame> call;

    public ChatClient(String user, String host, int port) {
        this.user = user;
        this.channel = ManagedChannelBuilder.forAddress(host, port).usePlaintext().build();
    }

    public void start() {
        connect();
        timer.scheduleAtFixedRate(this::checkSilence, 1, 1, TimeUnit.SECONDS);
    }

    public void say(String text) {
        write(ClientFrame.newBuilder().setSend(SendMessage.newBuilder().setText(text)).build());
    }

    private synchronized void write(ClientFrame f) {
        try {
            if (call != null) call.onNext(f);
        } catch (IllegalStateException e) {
            System.out.println("not sent, reconnecting: " + e.getMessage());
        }
    }

    private void connect() {
        lastFrameAt = System.currentTimeMillis();
        ChatServiceGrpc.ChatServiceStub stub = ChatServiceGrpc.newStub(channel);
        stub.converse(new ClientResponseObserver<ClientFrame, ServerFrame>() {
            @Override
            public void beforeStart(ClientCallStreamObserver<ClientFrame> requestStream) {
                call = requestStream;
            }

            @Override
            public void onNext(ServerFrame f) {
                lastFrameAt = System.currentTimeMillis();
                attempt.set(0);
                switch (f.getBodyCase()) {
                    case PING -> {
                        System.out.println("ping");
                        write(ClientFrame.newBuilder().setPong(Pong.getDefaultInstance()).build());
                    }
                    case MESSAGE -> {
                        cursor.accumulateAndGet(f.getMessage().getSeq(), Math::max);
                        System.out.println(f.getMessage().getSeq() + " " + f.getMessage().getAuthor()
                                + ": " + f.getMessage().getText());
                    }
                    default -> { }
                }
            }

            @Override
            public void onError(Throwable t) {
                System.out.println("stream closed: " + t.getMessage());
                scheduleReconnect();
            }

            @Override
            public void onCompleted() {
                scheduleReconnect();
            }
        });
        write(ClientFrame.newBuilder().setHello(
                Hello.newBuilder().setUserId(user).setResumeAfter(cursor.get())).build());
    }

    private void scheduleReconnect() {
        long n = attempt.incrementAndGet();
        long delay = nextBackoffMillis(n);
        System.out.println("reconnecting in " + delay + " ms (attempt " + n + ", resume after " + cursor.get() + ")");
        timer.schedule(this::connect, delay, TimeUnit.MILLISECONDS);
    }

    private void checkSilence() {
        ClientCallStreamObserver<ClientFrame> c = call;
        if (c != null && System.currentTimeMillis() - lastFrameAt > SILENCE_LIMIT_MS) {
            c.cancel("no ping for 15 s", null);
            lastFrameAt = System.currentTimeMillis();
        }
    }

    static long nextBackoffMillis(long attempt) {
        long cap = Math.min(MAX_BACKOFF_MS, 200L << Math.min(attempt, 6));
        return cap / 2 + ThreadLocalRandom.current().nextLong(cap / 2 + 1);
    }

    public static void main(String[] args) throws Exception {
        ChatClient client = new ChatClient(args[0], "localhost", 8090);
        client.start();
        try (BufferedReader in = new BufferedReader(new InputStreamReader(System.in))) {
            for (String line; (line = in.readLine()) != null; ) {
                client.say(line);
            }
        }
        System.exit(0);
    }
}
`,
      },
    ],
    solutionNotes: 'The server keeps every message in a log with a sequence number. The client keeps the highest sequence it has seen and sends it in Hello, so a reconnect replays only what it missed. Backoff doubles the cap per attempt up to 10 seconds and uses jitter so many clients do not retry together. The server pings every 5 seconds, and the client cancels a stream after 15 seconds without any frame, which catches a connection that is open but dead. Some load balancers close idle connections even with gRPC keepalive configured. That is why the ping is application-level. This lab keeps the log in memory, so a server restart loses it. That makes the cursor useless after a restart, as the test shows.',
  },
];
