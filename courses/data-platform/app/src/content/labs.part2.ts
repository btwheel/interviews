import type { Lab } from '../types'

export const labsPart2: Lab[] = [
  {
    id: 'lab-cdc',
    title: 'Debezium outbox: Postgres WAL to Kafka with the EventRouter',
    roadmap: 'outbox-cdc',
    objective: 'Run Postgres with logical decoding, a Debezium 2.7 Kafka Connect worker, and the Debezium outbox EventRouter. Insert an order and its outbox row in one transaction, then read the routed event from Kafka.',
    why: 'With CDC the application only writes rows. Debezium reads the WAL and routes each outbox row to a topic. The delivery is at-least-once, not exactly-once, so the consumer must dedupe.',
    prerequisites: [
      'Docker Compose, curl, basic psql',
      'The lab-backend outbox concept (a row per event, written in the business transaction)',
      'Kafka topic and consumer basics',
    ],
    starter: [
      {
        path: 'docker-compose.yml',
        lang: 'yaml',
        code: `services:
  postgres:
    image: postgres:16-alpine
    command: ["postgres", "-c", "wal_level=logical"]
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: application
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro
      - ./sql:/sql:ro

  kafka:
    image: apache/kafka:3.7.0
    ports:
      - "29092:29092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093,PLAINTEXT_HOST://:29092
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092,PLAINTEXT_HOST://localhost:29092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0

  connect:
    image: debezium/connect:2.7
    depends_on:
      - kafka
      - postgres
    ports:
      - "8083:8083"
    environment:
      BOOTSTRAP_SERVERS: kafka:9092
      GROUP_ID: 1
      CONFIG_STORAGE_TOPIC: connect_configs
      OFFSET_STORAGE_TOPIC: connect_offsets
      STATUS_STORAGE_TOPIC: connect_statuses
      CONNECT_CONFIG_STORAGE_REPLICATION_FACTOR: 1
      CONNECT_OFFSET_STORAGE_REPLICATION_FACTOR: 1
      CONNECT_STATUS_STORAGE_REPLICATION_FACTOR: 1
      OFFSET_FLUSH_INTERVAL_MS: 60000
`,
      },
      {
        path: 'schema.sql',
        lang: 'sql',
        code: `CREATE SCHEMA IF NOT EXISTS application;

CREATE TABLE application.orders (
  id          bigserial PRIMARY KEY,
  user_id     text NOT NULL,
  qty         int NOT NULL CHECK (qty > 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE application.outbox (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aggregate_id    varchar(50) NOT NULL,
  aggregate_type  varchar(50) NOT NULL,
  type            varchar(50) NOT NULL,
  payload         jsonb NOT NULL,
  timestamp       bigint NOT NULL
);

CREATE PUBLICATION dbz_publication FOR TABLE application.outbox WITH (publish = 'insert');
`,
      },
      {
        path: 'connector.json',
        lang: 'json',
        code: `{
  "name": "outbox-connector",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.user": "lab",
    "database.password": "lab",
    "database.dbname": "application",
    "topic.prefix": "outbox-cdc",
    "plugin.name": "pgoutput",
    "publication.name": "dbz_publication",
    "publication.autocreate.mode": "disabled",
    "table.include.list": "application.outbox",
    "tasks.max": "1",
    "tombstones.on.delete": "false",
    "transforms": "outbox",
    "transforms.outbox.type": "io.debezium.transforms.outbox.EventRouter",
    "transforms.outbox.table.field.event.id": "id",
    "transforms.outbox.table.field.event.key": "aggregate_id",
    "transforms.outbox.table.field.event.type": "type",
    "transforms.outbox.table.field.event.payload": "payload",
    "transforms.outbox.route.by.field": "aggregate_type",
    "transforms.outbox.route.topic.replacement": "outbox.\${routedByValue}",
    "transforms.outbox.table.fields.additional.placement": "timestamp:header:timestamp",
    "key.converter": "org.apache.kafka.connect.storage.StringConverter",
    "value.converter": "org.apache.kafka.connect.storage.StringConverter"
  }
}
`,
      },
      {
        path: 'sql/insert_order.sql',
        lang: 'sql',
        code: `WITH o AS (
  INSERT INTO application.orders (user_id, qty) VALUES ('u1', 3) RETURNING id
)
INSERT INTO application.outbox (aggregate_id, aggregate_type, type, payload, timestamp)
SELECT id::text, 'order', 'OrderCreated', jsonb_build_object('orderId', id, 'qty', 3),
       (extract(epoch from now()) * 1000)::bigint
FROM o;
`,
      },
    ],
    requirements: [
      'Postgres runs with wal_level=logical. The publication covers only the outbox table and only inserts.',
      'The connector uses the EventRouter SMT. Events for aggregate_type order go to the topic outbox.order.',
      'The business row and the outbox row are written in one statement or one transaction.',
      'Keep tombstones.on.delete=false. Outbox rows are not updated or deleted by the application in this lab.',
    ],
    steps: [
      '1. Start the stack with docker compose up -d. Wait until Connect answers on port 8083.',
      '2. Register connector.json with the Connect REST API.',
      '3. Check that the connector and its task are RUNNING.',
      '4. Insert one order with sql/insert_order.sql.',
      '5. Read the topic outbox.order and check the key and the payload.',
      '6. Explain why the topic is outbox.order and not outbox-cdc.application.outbox.',
      '7. Run the at-least-once check in the tests and record what you see.',
    ],
    expected: 'The connector is RUNNING. One insert produces one message on outbox.order with key equal to the order id and the payload as JSON.',
    tests: [
      'curl -s localhost:8083/connectors -> []',
      'curl -s -X POST -H "Content-Type: application/json" --data @connector.json localhost:8083/connectors -> JSON with "name":"outbox-connector"',
      'curl -s localhost:8083/connectors/outbox-connector/status -> "state":"RUNNING" for the connector and for its task',
      'docker compose exec postgres psql -U lab -d application -f /sql/insert_order.sql -> INSERT 0 1',
      'docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server kafka:9092 --topic outbox.order --from-beginning --max-messages 1 --property print.key=true -> a key with the order id, then a JSON object with orderId and qty 3',
      'At-least-once check: docker compose kill connect, run insert_order.sql again, docker compose start connect, then consume outbox.order from the beginning. Record the count of messages for the new order id. One or two are both possible, depending on whether the offset was flushed before the kill. Two means the duplicate was delivered.',
    ],
    done: 'The connector runs, one insert gives one event, and you have seen (or reasoned through) a redelivery after a kill. You can explain why the claim "exactly-once" is wrong for this path without a consumer dedupe.',
    advanced: 'Add a daily cleanup job for outbox rows older than 7 days. Decide whether the cleanup should run as a delete or as a retention partition, and check that the connector still reads every insert before the delete. Write down the failure you would see if the cleanup ran before Debezium read the rows.',
    solution: [
      {
        path: 'consumer/dedupe.sql',
        lang: 'sql',
        code: `CREATE TABLE consumed_events (
  event_id     text PRIMARY KEY,
  consumed_at  timestamptz NOT NULL DEFAULT now()
);

-- Run inside the consumer's own transaction, with the event id from the record header.
-- Insert first. If the insert wrote 0 rows, the event was seen before: commit and skip.
-- If it wrote 1 row, apply the business change in the same transaction, then commit.
INSERT INTO consumed_events (event_id) VALUES ($1) ON CONFLICT (event_id) DO NOTHING;
`,
      },
    ],
    solutionNotes: 'Debezium with Kafka Connect gives at-least-once delivery for this path. Connect restarts re-read the WAL from the last flushed offset, so the same outbox row can be emitted again. Kafka idempotent producers stop duplicates from producer retries only, not from a replayed WAL. Kafka Connect exactly-once source support is a separate feature and is not enabled in this lab. The consumer therefore keeps consumed_events with the event id as primary key and writes the row in the same transaction as its side effect. A CDC setup is often described as exactly-once. Without consumer dedupe or transaction settings, treat that claim as unproven.',
  },
  {
    id: 'lab-streams',
    title: 'Kafka Streams: 1-minute counts with suppress(untilWindowCloses) and a grace period',
    roadmap: 'kafka-streams',
    objective: 'Build a Kafka Streams 3.7.0 topology that counts trades per symbol in 1-minute windows, emits one final result per window with suppress, and proves it with TopologyTestDriver.',
    why: 'Without suppression a windowed count emits a new result for every event. Downstream stores then see many versions per window. The grace period decides how long late events are still accepted.',
    prerequisites: [
      'Java 21, Maven 3.9',
      'Kafka topic and key basics',
      'Windowing concepts: tumbling windows, event time, late arrivals',
    ],
    starter: [
      {
        path: 'pom.xml',
        lang: 'xml',
        code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId>
  <artifactId>streams-suppression-lab</artifactId>
  <version>1.0.0</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <kafka.version>3.7.0</kafka.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-streams</artifactId>
      <version>\${kafka.version}</version>
    </dependency>
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-streams-test-utils</artifactId>
      <version>\${kafka.version}</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.10.2</version>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-simple</artifactId>
      <version>2.0.13</version>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.2.5</version>
      </plugin>
    </plugins>
  </build>
</project>
`,
      },
      {
        path: 'src/main/java/lab/streams/TradeCountTopology.java',
        lang: 'java',
        code: `package lab.streams;

import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.Topology;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Materialized;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.kstream.TimeWindows;
import org.apache.kafka.streams.kstream.WindowedSerdes;
import java.time.Duration;

public final class TradeCountTopology {
    public static final String TRADES = "trades";
    public static final String COUNTS = "trade-counts";
    public static final long WINDOW_MS = 60_000L;

    private TradeCountTopology() {}

    public static Topology build() {
        StreamsBuilder builder = new StreamsBuilder();
        builder.stream(TRADES, Consumed.with(Serdes.String(), Serdes.String()))
                .groupByKey()
                .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMillis(WINDOW_MS), Duration.ofSeconds(30)))
                .count(Materialized.as("trade-count-store"))
                // TODO (learner): add .suppress(...) here, before toStream(), so each window is emitted once
                .toStream()
                .to(COUNTS, Produced.with(
                        WindowedSerdes.timeWindowedSerdeFrom(String.class, WINDOW_MS), Serdes.Long()));
        return builder.build();
    }
}
`,
      },
      {
        path: 'src/test/java/lab/streams/TradeCountTopologyTest.java',
        lang: 'java',
        code: `package lab.streams;

import static lab.streams.TradeCountTopology.COUNTS;
import static lab.streams.TradeCountTopology.TRADES;
import static lab.streams.TradeCountTopology.WINDOW_MS;
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.LongDeserializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.apache.kafka.common.utils.Utils;
import org.apache.kafka.streams.KeyValue;
import org.apache.kafka.streams.StreamsConfig;
import org.apache.kafka.streams.TestInputTopic;
import org.apache.kafka.streams.TestOutputTopic;
import org.apache.kafka.streams.TopologyTestDriver;
import org.apache.kafka.streams.kstream.Windowed;
import org.apache.kafka.streams.kstream.WindowedSerdes;
import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.util.List;
import java.util.Properties;

class TradeCountTopologyTest {

    @Test
    void emitsOneFinalCountPerWindow() {
        Properties props = new Properties();
        props.put(StreamsConfig.APPLICATION_ID_CONFIG, "trade-count-test");
        props.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "dummy:9092");
        try (TopologyTestDriver driver = new TopologyTestDriver(TradeCountTopology.build(), props)) {
            TestInputTopic<String, String> in = driver.createInputTopic(
                    TRADES, new StringSerializer(), new StringSerializer());
            TestOutputTopic<Windowed<String>, Long> out = driver.createOutputTopic(
                    COUNTS, WindowedSerdes.timeWindowedSerdeFrom(String.class, WINDOW_MS).deserializer(),
                    new LongDeserializer());

            Instant t0 = Instant.parse("2026-01-01T10:00:05Z");
            in.pipeInput("AAPL", "1", t0);
            in.pipeInput("AAPL", "1", t0.plusSeconds(15));
            in.pipeInput("AAPL", "1", t0.plusSeconds(35));
            in.pipeInput("MSFT", "1", t0.plusSeconds(120));

            List<KeyValue<Windowed<String>, Long>> aapl = out.readKeyValuesToList().stream()
                    .filter(kv -> kv.key.key().equals("AAPL")).toList();
            assertEquals(1, aapl.size());
            assertEquals(3L, aapl.get(0).value);
        }
    }
}
`,
      },
    ],
    requirements: [
      'Use Kafka Streams 3.7.0 and Java 21. The test uses TopologyTestDriver, so no broker is needed.',
      'Replace the TODO with suppress(Suppressed.untilWindowCloses(...)) on the windowed KTable, before toStream().',
      'Keep the 30-second grace period. Events later than window end plus grace are dropped by the window store.',
      'Do not change the test to make it pass. The test defines the expected behaviour.',
    ],
    steps: [
      '1. Run mvn test on the starter. Read the failure: the test saw three results for one window.',
      '2. Add suppress before toStream(). Use Suppressed.BufferConfig.unbounded() for this lab.',
      '3. Run mvn test again. Expect one result for the AAPL window with value 3.',
      '4. Remove the second event at t0 + 120 s from the test in a scratch copy. Explain why the window never emits.',
      '5. Explain the grace period in one sentence: what does it protect, and what does it cost?',
    ],
    expected: 'Starter: Tests run: 1, Failures: 1 (expected 1 result, got 3). After the suppress step: Tests run: 1, Failures: 0, BUILD SUCCESS.',
    tests: [
      'mvn test -> "Tests run: 1, Failures: 1" with the message expected: <1> but was: <3>',
      'mvn test after adding suppress -> "Tests run: 1, Failures: 0" and "BUILD SUCCESS"',
      'Scratch check: remove the MSFT event from the test. mvn test -> the AAPL result is not emitted, so the assertion fails with expected: <1> but was: <0>. This is the stream-time problem.',
    ],
    done: 'The topology emits one result per window after it closes, the test passes, and you can say when the window closes and what happens to a late event.',
    advanced: 'Built-in suppress depends on stream time and stalls when no new records arrive. Write a Processor API variant that flushes on wall-clock punctuation instead, and test that the last window still emits with no new input.',
    solution: [
      {
        path: 'src/main/java/lab/streams/TradeCountTopology.java',
        lang: 'java',
        code: `package lab.streams;

import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.Topology;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.Materialized;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.kstream.Suppressed;
import org.apache.kafka.streams.kstream.TimeWindows;
import org.apache.kafka.streams.kstream.WindowedSerdes;
import java.time.Duration;

public final class TradeCountTopology {
    public static final String TRADES = "trades";
    public static final String COUNTS = "trade-counts";
    public static final long WINDOW_MS = 60_000L;

    private TradeCountTopology() {}

    public static Topology build() {
        StreamsBuilder builder = new StreamsBuilder();
        builder.stream(TRADES, Consumed.with(Serdes.String(), Serdes.String()))
                .groupByKey()
                .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMillis(WINDOW_MS), Duration.ofSeconds(30)))
                .count(Materialized.as("trade-count-store"))
                .suppress(Suppressed.untilWindowCloses(Suppressed.BufferConfig.unbounded()))
                .toStream()
                .to(COUNTS, Produced.with(
                        WindowedSerdes.timeWindowedSerdeFrom(String.class, WINDOW_MS), Serdes.Long()));
        return builder.build();
    }
}
`,
      },
    ],
    solutionNotes: 'untilWindowCloses holds each window in a buffer until stream time passes window end plus grace, then emits the final count once. Late events within grace update the count and are emitted with it. Events after the grace period are dropped. BufferConfig.unbounded() can grow memory under a burst of open windows. In production choose maxBytes or maxRecords with a policy for a full buffer, and size the grace period from the real lateness of the events.',
  },
  {
    id: 'lab-k8s',
    title: 'kind cluster: Deployment, probes, HPA, ConfigMap and Secret for the outbox service',
    roadmap: 'kubernetes',
    objective: 'Deploy the lab-backend outbox service to a local kind cluster with probes, ConfigMap, Secret, a Service and an HPA. Break a rollout on purpose and roll it back.',
    why: 'Kubernetes sends traffic only to Ready pods and restarts dead ones. Probes decide what Ready and alive mean for your service, and a bad rollout is caught by the probes, not by a user.',
    prerequisites: [
      'Docker, kind 0.23 or newer, kubectl 1.29 or newer',
      'The lab-backend service (Spring Boot, outbox) built as a jar',
      'Basic YAML and Deployment concepts',
    ],
    starter: [
      {
        path: 'kind-config.yaml',
        lang: 'yaml',
        code: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
`,
      },
      {
        path: 'Dockerfile',
        lang: 'dockerfile',
        code: `FROM eclipse-temurin:21-jre
COPY target/outbox-service-1.0.0.jar /app/app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
`,
      },
      {
        path: 'k8s/infra.yaml',
        lang: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          env:
            - { name: POSTGRES_USER, value: app }
            - { name: POSTGRES_PASSWORD, value: app }
            - { name: POSTGRES_DB, value: app }
          ports:
            - containerPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  selector: { app: postgres }
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kafka
spec:
  replicas: 1
  selector:
    matchLabels: { app: kafka }
  template:
    metadata:
      labels: { app: kafka }
    spec:
      containers:
        - name: kafka
          image: apache/kafka:3.7.0
          env:
            - { name: KAFKA_NODE_ID, value: "1" }
            - { name: KAFKA_PROCESS_ROLES, value: broker,controller }
            - { name: KAFKA_LISTENERS, value: "PLAINTEXT://:9092,CONTROLLER://:9093" }
            - { name: KAFKA_ADVERTISED_LISTENERS, value: "PLAINTEXT://kafka:9092" }
            - { name: KAFKA_CONTROLLER_LISTENER_NAMES, value: CONTROLLER }
            - { name: KAFKA_LISTENER_SECURITY_PROTOCOL_MAP, value: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT" }
            - { name: KAFKA_CONTROLLER_QUORUM_VOTERS, value: "1@kafka:9093" }
            - { name: KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR, value: "1" }
            - { name: KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR, value: "1" }
            - { name: KAFKA_TRANSACTION_STATE_LOG_MIN_ISR, value: "1" }
            - { name: KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS, value: "0" }
          ports:
            - containerPort: 9092
---
apiVersion: v1
kind: Service
metadata:
  name: kafka
spec:
  selector: { app: kafka }
  ports:
    - port: 9092
      targetPort: 9092
`,
      },
      {
        path: 'k8s/configmap.yaml',
        lang: 'yaml',
        code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: outbox-config
data:
  SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/app
  SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
  OUTBOX_TOPIC: orders.events
  OUTBOX_BATCH_SIZE: "100"
  OUTBOX_POLL_MS: "2000"
`,
      },
      {
        path: 'k8s/secret.yaml',
        lang: 'yaml',
        code: `# Lab values only. Never commit real credentials. Create real ones with kubectl create secret.
apiVersion: v1
kind: Secret
metadata:
  name: outbox-secret
type: Opaque
stringData:
  SPRING_DATASOURCE_USERNAME: app
  SPRING_DATASOURCE_PASSWORD: app
`,
      },
      {
        path: 'k8s/deployment.yaml',
        lang: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: outbox-service
spec:
  replicas: 2
  selector:
    matchLabels: { app: outbox-service }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    metadata:
      labels: { app: outbox-service }
    spec:
      containers:
        - name: app
          image: outbox-service:1
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef: { name: outbox-config }
            - secretRef: { name: outbox-secret }
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 512Mi }
          # TODO (learner): add readinessProbe (/actuator/health/readiness) and livenessProbe (/actuator/health/liveness) on port 8080
`,
      },
      {
        path: 'k8s/service.yaml',
        lang: 'yaml',
        code: `apiVersion: v1
kind: Service
metadata:
  name: outbox-service
spec:
  selector: { app: outbox-service }
  ports:
    - port: 8080
      targetPort: 8080
`,
      },
      {
        path: 'k8s/hpa.yaml',
        lang: 'yaml',
        code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: outbox-service
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: outbox-service
  minReplicas: 2
  maxReplicas: 5
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
`,
      },
    ],
    requirements: [
      'Run the service with the lab-backend jar. Its actuator endpoints must be on port 8080 and the actuator health groups must be enabled (see the advanced challenge for the properties).',
      'Config comes from the ConfigMap. Credentials come from the Secret, never from the Deployment env.',
      'Add readiness and liveness probes to the Deployment. Readiness decides whether the Service sends traffic. Liveness decides when a container restarts.',
      'Rollouts use maxUnavailable 0, so old pods serve traffic until new pods are Ready.',
    ],
    steps: [
      '1. Create the kind cluster with two nodes. Check kubectl get nodes.',
      '2. Build the jar, build the image as outbox-service:1, and load it into kind.',
      '3. Apply the infrastructure, then the rest. Load the schema into Postgres with psql.',
      '4. Add the probes to k8s/deployment.yaml and apply it.',
      '5. Break the rollout: point SPRING_DATASOURCE_URL to an unreachable host. Watch the rollout stall.',
      '6. Roll back with kubectl rollout undo. Confirm the old pods serve traffic during the stall.',
      '7. Install metrics-server so the HPA has CPU data. Check the HPA TARGETS column.',
    ],
    expected: 'Rollouts succeed with probes. The broken rollout stalls with new pods at 0/1 READY while the old pods keep serving. rollout undo returns the Deployment to the last working revision.',
    tests: [
      'kind create cluster --name lab --config kind-config.yaml -> "Set kubectl context to \\"kind-lab\\""',
      'kubectl get nodes -> two nodes, both Ready',
      'mvn -q package -DskipTests && docker build -t outbox-service:1 . && kind load docker-image outbox-service:1 --name lab -> image loaded without errors',
      'kubectl exec -i deploy/postgres -- psql -U app -d app < schema.sql -> CREATE TABLE twice, CREATE INDEX',
      'kubectl rollout status deploy/outbox-service -> deployment "outbox-service" successfully rolled out',
      'kubectl port-forward svc/outbox-service 8080:8080 (second terminal), then curl -s -X POST "localhost:8080/orders?userId=u1&symbol=ASELS&qty=1" -> an order id',
      'kubectl set env deploy/outbox-service SPRING_DATASOURCE_URL=jdbc:postgresql://nowhere:5432/app -> rollout status waits; kubectl get pods shows one new pod at 0/1 READY and the old pods at 1/1 READY',
      'kubectl rollout undo deploy/outbox-service -> deployment.apps/outbox-service rolled back; kubectl rollout status then succeeds',
      'kubectl get hpa outbox-service -> TARGETS shows a CPU percentage (after metrics-server is running)',
    ],
    done: 'Two pods run Ready behind the Service. A broken rollout stalls on readiness and is rolled back with one command. You can say which probe restarts a container and which one removes it from the Service.',
    advanced: 'Add a PodDisruptionBudget with minAvailable 1. Then run kubectl drain on the worker node and check that the eviction waits. Add the actuator properties (management.endpoint.health.probes.enabled=true, the health groups) to the service and explain why liveness should not check the database.',
    solution: [
      {
        path: 'k8s/deployment.yaml',
        lang: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: outbox-service
spec:
  replicas: 2
  selector:
    matchLabels: { app: outbox-service }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    metadata:
      labels: { app: outbox-service }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: app
          image: outbox-service:1
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef: { name: outbox-config }
            - secretRef: { name: outbox-secret }
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 512Mi }
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            initialDelaySeconds: 10
            periodSeconds: 5
            failureThreshold: 3
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            initialDelaySeconds: 30
            periodSeconds: 10
            failureThreshold: 3
`,
      },
    ],
    solutionNotes: 'Readiness gates traffic and rollouts: with maxUnavailable 0 a new pod that never becomes Ready blocks the rollout while the old pods serve. Liveness restarts a container that is stuck. Keep the database out of liveness. A database outage would restart every pod and make it worse. Readiness may depend on dependencies, but only if that is what you want to stop sending traffic for. Production gateways often run the same pattern on a managed cluster with Helm and KEDA. This lab uses kind and plain YAML, and it does not show a production cluster.',
  },
];
