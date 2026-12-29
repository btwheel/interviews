import type { Lab } from '../types'
import { schemaSummary } from './sqlSeed'

export const labsPart1: Lab[] = [
  {
    id: 'lab-sql',
    title: 'In-browser PostgreSQL: 18 exercises on trades and events',
    roadmap: 'sql-analytics',
    objective: 'Solve the 18 SQL exercises in the SQL lab and be able to state the grain of each result.',
    why: 'Trades and app events are logs. Dedup, running totals, sessionization, outbox lag and idempotent upserts are the queries a data platform team writes every week.',
    prerequisites: [
      'SELECT, JOIN, GROUP BY, HAVING',
      'Window functions: ROW_NUMBER, LAG, SUM OVER with a frame',
      'Basic PostgreSQL: jsonb operators, EXPLAIN ANALYZE',
    ],
    starter: [
      { path: 'schema.txt', lang: 'text', code: schemaSummary },
    ],
    requirements: [
      'Use only the tables in schema.txt. The lab database is seeded with the same data for every learner.',
      'Each exercise must pass Check answer. Running the query is not enough.',
      'Write an attempt before you open the worked solution.',
      'For each exercise, write one sentence that names the grain of the result (one row per what?).',
    ],
    steps: [
      '1. Warm-up: sql-01 (aggregate per instrument), sql-02 (anti-join), sql-03 (daily buckets), sql-04 (running sum per account).',
      '2. Latest row and dedup: sql-05 (latest trade per account), sql-06 (dedupe trades that arrived twice).',
      '3. Conditional aggregation: sql-07 (net position). Read the worked solution only after one failed attempt.',
      '4. Time series: sql-08 (LAG for day-over-day change), sql-09 (seven-day moving average with a window frame).',
      '5. Ranking and cohorts: sql-10 (top 3 per group), sql-11 (monthly signup cohorts and first-trade conversion).',
      '6. Events: sql-12 (sessionize by a 30-minute gap), sql-15 (jsonb grouping), sql-16 (funnel).',
      '7. Platform queries: sql-13 (outbox lag), sql-14 (keyset pagination), sql-17 (read a query plan).',
      '8. Writes: sql-18 (idempotent upsert of a daily aggregate). Run it twice and check that the second run changes nothing.',
    ],
    expected: 'All 18 exercises pass Check answer. The verdict for a wrong answer names the first row that differs (for ordered exercises) or says that values differ when row order is ignored (see sameResult in lib/sqlEngine.ts).',
    tests: [
      'Open the SQL lab, select sql-01 and click Check answer. Expect a passing verdict.',
      'Repeat for sql-02 to sql-18. Expect 18 passing verdicts out of 18.',
      'On sql-07, change the ORDER BY to the opposite direction on a result with more than one row. Expect the verdict "Row N differs. Check values and ORDER BY."',
      'On sql-18, run the statement twice in a row. The second run must leave the aggregate table unchanged.',
    ],
    done: '18 of 18 exercises pass Check answer. For sql-07 you can explain why dedup runs before the aggregate, and what a duplicate trade does to a position.',
    advanced: 'Write a row-level security policy on accounts so that a session sees only the accounts of the user named in the setting app.user_id. Use ALTER TABLE accounts ENABLE ROW LEVEL SECURITY and CREATE POLICY accounts_own ON accounts USING (user_id = current_setting(\'app.user_id\')::int). Then check the policy from a role that is not the table owner. Table owners bypass RLS unless you also run ALTER TABLE accounts FORCE ROW LEVEL SECURITY.',
    solution: [
      {
        path: 'solutions/sql-07.sql',
        lang: 'sql',
        code: `WITH dedup AS (
  SELECT DISTINCT ON (idempotency_key) *
  FROM trades
  ORDER BY idempotency_key, id
)
SELECT d.account_id, i.symbol,
       SUM(CASE WHEN d.side = 'buy' THEN d.qty ELSE -d.qty END) AS net_qty
FROM dedup d
JOIN instruments i ON i.id = d.instrument_id
WHERE d.account_id = 1003
GROUP BY d.account_id, i.symbol
HAVING SUM(CASE WHEN d.side = 'buy' THEN d.qty ELSE -d.qty END) <> 0
ORDER BY i.symbol;`,
      },
    ],
    solutionNotes: 'sql-07 keeps the lowest id per idempotency key, then sums signed quantity per account and instrument. HAVING drops positions that net to zero. Without the dedup step every duplicate doubles a position. A streaming aggregate has the same failure when delivery is at-least-once, which is why the dedup key must exist before the aggregate.',
  },
  {
    id: 'lab-kafka',
    title: 'Local Kafka: idempotent producer and a consumer that dedupes after a crash',
    roadmap: 'kafka-core',
    objective: 'Run a single-node Kafka 3.7.0 broker in KRaft mode with Docker, send payment events with an idempotent producer, and show duplicate ledger rows after a consumer crash. Then fix it with an idempotent consumer.',
    why: 'Producer retries and consumer crashes both cause redelivery. The producer settings stop duplicates from retries. A consumer that commits its offset late needs a dedupe key that is written in the same database transaction as its side effect.',
    prerequisites: [
      'Docker Desktop or another Docker engine, Java 21, Maven 3.9',
      'Basic Kafka vocabulary: topic, partition, consumer group, offset',
      'SQL INSERT with ON CONFLICT',
    ],
    starter: [
      {
        path: 'docker-compose.yml',
        lang: 'yaml',
        code: `services:
  kafka:
    image: apache/kafka:3.7.0
    ports:
      - "9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0
      KAFKA_NUM_PARTITIONS: 3

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: lab
      POSTGRES_DB: ledger
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro
`,
      },
      {
        path: 'schema.sql',
        lang: 'sql',
        code: `CREATE TABLE ledger_entries (
  id          bigserial PRIMARY KEY,
  event_id    text NOT NULL,
  account_id  text NOT NULL,
  amount      numeric(18, 2) NOT NULL
);

CREATE TABLE processed_events (
  event_id    text PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now()
);
`,
      },
      {
        path: 'pom.xml',
        lang: 'xml',
        code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>lab</groupId>
  <artifactId>kafka-idempotent-lab</artifactId>
  <version>1.0.0</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.apache.kafka</groupId>
      <artifactId>kafka-clients</artifactId>
      <version>3.7.0</version>
    </dependency>
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <version>42.7.3</version>
    </dependency>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-simple</artifactId>
      <version>2.0.13</version>
    </dependency>
  </dependencies>
</project>
`,
      },
      {
        path: 'src/main/java/lab/OrderProducer.java',
        lang: 'java',
        code: `package lab;

import org.apache.kafka.clients.producer.KafkaProducer;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.serialization.StringSerializer;
import java.util.Properties;

public class OrderProducer {
    public static void main(String[] args) throws Exception {
        int count = args.length > 0 ? Integer.parseInt(args[0]) : 10;
        Properties p = new Properties();
        p.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        p.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        p.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        p.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
        p.put(ProducerConfig.ACKS_CONFIG, "all");
        p.put(ProducerConfig.MAX_IN_FLIGHT_REQUESTS_PER_CONNECTION, 5);
        try (KafkaProducer<String, String> producer = new KafkaProducer<>(p)) {
            for (int i = 1; i <= count; i++) {
                String eventId = "evt-" + i;
                producer.send(new ProducerRecord<>("payments", eventId, eventId + ",acc-1," + (i * 10))).get();
            }
            producer.flush();
        }
        System.out.println("sent " + count);
    }
}
`,
      },
      {
        path: 'src/main/java/lab/LedgerConsumer.java',
        lang: 'java',
        code: `package lab;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.time.Duration;
import java.util.List;
import java.util.Properties;

public class LedgerConsumer {

    public static void main(String[] args) throws Exception {
        String mode = args.length > 0 ? args[0] : "naive";
        boolean crashBeforeCommit = args.length > 1 && args[1].equals("crash");
        Properties p = new Properties();
        p.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        p.put(ConsumerConfig.GROUP_ID_CONFIG, "ledger");
        p.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        p.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        p.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        p.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        try (Connection db = DriverManager.getConnection("jdbc:postgresql://localhost:5432/ledger", "lab", "lab");
             KafkaConsumer<String, String> consumer = new KafkaConsumer<>(p)) {
            consumer.subscribe(List.of("payments"));
            while (true) {
                var batch = consumer.poll(Duration.ofSeconds(5));
                if (batch.isEmpty()) break;
                db.setAutoCommit(false);
                for (ConsumerRecord<String, String> r : batch) {
                    if (mode.equals("once")) applyOnce(db, r);
                    else applyNaive(db, r);
                }
                db.commit();
                if (crashBeforeCommit) System.exit(1);
                consumer.commitSync();
            }
        }
        System.out.println("done");
    }

    static void applyNaive(Connection db, ConsumerRecord<String, String> r) throws Exception {
        String[] f = r.value().split(",");
        try (PreparedStatement ps = db.prepareStatement(
                "INSERT INTO ledger_entries (event_id, account_id, amount) VALUES (?, ?, ?)")) {
            ps.setString(1, r.key());
            ps.setString(2, f[1]);
            ps.setBigDecimal(3, new BigDecimal(f[2]));
            ps.executeUpdate();
        }
    }

    // TODO (learner): insert the event id into processed_events with ON CONFLICT (event_id) DO NOTHING.
    // Call applyNaive only when that insert wrote one row. Both writes run in the same transaction as the batch.
    static void applyOnce(Connection db, ConsumerRecord<String, String> r) throws Exception {
        throw new UnsupportedOperationException("implement applyOnce");
    }
}
`,
      },
    ],
    requirements: [
      'Use Kafka 3.7.0 in KRaft mode (no ZooKeeper). Do not use an older image.',
      'The producer must use enable.idempotence=true and acks=all.',
      'The consumer must turn auto-commit off and commit offsets only after the database transaction commits.',
      'Demonstrate the duplicate in "naive" mode, then make "once" mode produce exactly one ledger row per event id.',
    ],
    steps: [
      '1. Start the broker and Postgres: docker compose up -d. Wait until Postgres accepts connections.',
      '2. Create the topic with 3 partitions (command in tests).',
      '3. Send 10 events with OrderProducer.',
      '4. Run LedgerConsumer in naive mode with the crash flag. The process exits after the database commit and before the Kafka commit.',
      '5. Run LedgerConsumer in naive mode again. Count the rows. Explain why the same events arrived twice.',
      '6. Truncate the tables, reset the consumer group offsets, and implement applyOnce.',
      '7. Repeat step 4 and step 5 in once mode. The row count must equal the number of events.',
    ],
    expected: 'Naive mode after a crash: 20 ledger rows for 10 events. Once mode after a crash: 10 ledger rows and 10 processed_events rows.',
    tests: [
      'docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic payments --partitions 3 -> "Created topic payments."',
      'mvn -q compile exec:java -Dexec.mainClass=lab.OrderProducer -Dexec.args=10 -> prints "sent 10"',
      'mvn -q compile exec:java -Dexec.mainClass=lab.LedgerConsumer -Dexec.args="naive crash"; echo $? -> prints 1',
      'docker compose exec postgres psql -U lab -d ledger -c "SELECT count(*) FROM ledger_entries" -> 10',
      'mvn -q compile exec:java -Dexec.mainClass=lab.LedgerConsumer -Dexec.args=naive -> prints "done"; then the same count query returns 20',
      'docker compose exec postgres psql -U lab -d ledger -c "SELECT event_id, count(*) FROM ledger_entries GROUP BY 1 HAVING count(*) > 1" -> 10 rows, each with count 2',
      'After TRUNCATE ledger_entries, processed_events and a reset of group ledger to earliest, run once mode with crash, then once mode without crash. Count query: 10',
    ],
    done: 'Naive mode shows the duplicate with the crash flag. Once mode shows exactly one ledger row per event after the same crash. You can explain why the commit order (database first, then Kafka offset) is the one that gives at-least-once delivery.',
    advanced: 'Enable transactional.id on the producer and read_committed on the consumer. Then explain why this still does not make the database write exactly-once. Name the boundary that a Kafka transaction cannot cover.',
    solution: [
      {
        path: 'src/main/java/lab/LedgerConsumer.java',
        lang: 'java',
        code: `package lab;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.common.serialization.StringDeserializer;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.time.Duration;
import java.util.List;
import java.util.Properties;

public class LedgerConsumer {

    public static void main(String[] args) throws Exception {
        String mode = args.length > 0 ? args[0] : "naive";
        boolean crashBeforeCommit = args.length > 1 && args[1].equals("crash");
        Properties p = new Properties();
        p.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:9092");
        p.put(ConsumerConfig.GROUP_ID_CONFIG, "ledger");
        p.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        p.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        p.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        p.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        try (Connection db = DriverManager.getConnection("jdbc:postgresql://localhost:5432/ledger", "lab", "lab");
             KafkaConsumer<String, String> consumer = new KafkaConsumer<>(p)) {
            consumer.subscribe(List.of("payments"));
            while (true) {
                var batch = consumer.poll(Duration.ofSeconds(5));
                if (batch.isEmpty()) break;
                db.setAutoCommit(false);
                for (ConsumerRecord<String, String> r : batch) {
                    if (mode.equals("once")) applyOnce(db, r);
                    else applyNaive(db, r);
                }
                db.commit();
                if (crashBeforeCommit) System.exit(1);
                consumer.commitSync();
            }
        }
        System.out.println("done");
    }

    static void applyNaive(Connection db, ConsumerRecord<String, String> r) throws Exception {
        String[] f = r.value().split(",");
        try (PreparedStatement ps = db.prepareStatement(
                "INSERT INTO ledger_entries (event_id, account_id, amount) VALUES (?, ?, ?)")) {
            ps.setString(1, r.key());
            ps.setString(2, f[1]);
            ps.setBigDecimal(3, new BigDecimal(f[2]));
            ps.executeUpdate();
        }
    }

    static void applyOnce(Connection db, ConsumerRecord<String, String> r) throws Exception {
        try (PreparedStatement ps = db.prepareStatement(
                "INSERT INTO processed_events (event_id) VALUES (?) ON CONFLICT (event_id) DO NOTHING")) {
            ps.setString(1, r.key());
            if (ps.executeUpdate() == 0) return;
        }
        applyNaive(db, r);
    }
}
`,
      },
    ],
    solutionNotes: 'The producer settings only stop duplicates that come from producer retries. The consumer redelivers a batch whenever it crashes between the database commit and the Kafka offset commit. The fix does not depend on Kafka: processed_events has the event id as primary key, and its insert shares a transaction with the ledger write. A second delivery hits ON CONFLICT and does nothing. The database commit must happen before the offset commit. If the order is reversed, a crash after the offset commit loses the event.',
  },
  {
    id: 'lab-backend',
    title: 'Spring Boot transactional outbox: Postgres to Kafka',
    roadmap: 'distributed-systems',
    objective: 'Build a Spring Boot 3.3.0 service that writes an order and an outbox row in one database transaction. A scheduled poller publishes unpublished rows to Kafka and marks them published.',
    why: 'A service that writes to a database and then calls Kafka can lose one of the two writes. The outbox keeps both writes in one transaction. The poller is then at-least-once, and consumers must dedupe.',
    prerequisites: [
      'Java 21, Maven 3.9, Docker',
      'Spring Boot basics: controllers, JdbcTemplate, @Transactional, @Scheduled',
      'The kafka-idempotent lab (lab-kafka) is useful but not required',
    ],
    starter: [
      {
        path: 'docker-compose.yml',
        lang: 'yaml',
        code: `services:
  kafka:
    image: apache/kafka:3.7.0
    ports:
      - "9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: 0

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes:
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro
`,
      },
      {
        path: 'schema.sql',
        lang: 'sql',
        code: `CREATE TABLE orders (
  id          bigserial PRIMARY KEY,
  user_id     text NOT NULL,
  symbol      text NOT NULL,
  qty         int NOT NULL CHECK (qty > 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE outbox (
  id              bigserial PRIMARY KEY,
  aggregate_type  text NOT NULL,
  aggregate_id    text NOT NULL,
  type            text NOT NULL,
  payload         jsonb NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  published_at    timestamptz
);

CREATE INDEX outbox_unpublished_idx ON outbox (id) WHERE published_at IS NULL;
`,
      },
      {
        path: 'pom.xml',
        lang: 'xml',
        code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.3.0</version>
  </parent>
  <groupId>lab</groupId>
  <artifactId>outbox-service</artifactId>
  <version>1.0.0</version>
  <properties>
    <java.version>21</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-jdbc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.kafka</groupId>
      <artifactId>spring-kafka</artifactId>
    </dependency>
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
`,
      },
      {
        path: 'src/main/resources/application.properties',
        lang: 'properties',
        code: `spring.datasource.url=jdbc:postgresql://localhost:5432/app
spring.datasource.username=app
spring.datasource.password=app
spring.kafka.bootstrap-servers=localhost:9092
spring.kafka.producer.acks=all
spring.kafka.producer.properties.enable.idempotence=true
outbox.topic=orders.events
outbox.batch-size=100
outbox.poll-ms=2000
`,
      },
      {
        path: 'src/main/java/lab/outbox/OutboxApplication.java',
        lang: 'java',
        code: `package lab.outbox;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class OutboxApplication {
    public static void main(String[] args) {
        SpringApplication.run(OutboxApplication.class, args);
    }
}
`,
      },
      {
        path: 'src/main/java/lab/outbox/OrderController.java',
        lang: 'java',
        code: `package lab.outbox;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping("/orders")
    public long place(@RequestParam String userId, @RequestParam String symbol, @RequestParam int qty) {
        return orders.placeOrder(userId, symbol, qty);
    }
}
`,
      },
      {
        path: 'src/main/java/lab/outbox/OrderService.java',
        lang: 'java',
        code: `package lab.outbox;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;

@Service
public class OrderService {
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    public OrderService(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @Transactional
    public long placeOrder(String userId, String symbol, int qty) {
        long orderId = jdbc.queryForObject(
                "INSERT INTO orders (user_id, symbol, qty) VALUES (?, ?, ?) RETURNING id",
                Long.class, userId, symbol, qty);
        jdbc.update(
                "INSERT INTO outbox (aggregate_type, aggregate_id, type, payload) VALUES (?, ?, ?, ?::jsonb)",
                "order", String.valueOf(orderId), "OrderPlaced", toJson(Map.of(
                        "orderId", orderId, "userId", userId, "symbol", symbol, "qty", qty)));
        return orderId;
    }

    private String toJson(Map<String, Object> body) {
        try {
            return json.writeValueAsString(body);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
`,
      },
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

@Component
public class OutboxPoller {
    private final JdbcTemplate jdbc;
    private final KafkaTemplate<String, String> kafka;
    private final String topic;
    private final int batchSize;

    public OutboxPoller(JdbcTemplate jdbc, KafkaTemplate<String, String> kafka,
                        @Value("\${outbox.topic}") String topic,
                        @Value("\${outbox.batch-size}") int batchSize) {
        this.jdbc = jdbc;
        this.kafka = kafka;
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
            publish(row);
            markPublished(row.id());
        }
    }

    void publish(Row row) {
        throw new UnsupportedOperationException("implement publish: send to kafka and wait for the ack, throw on failure");
    }

    void markPublished(long id) {
        jdbc.update("UPDATE outbox SET published_at = now() WHERE id = ?", id);
    }

    record Row(long id, String aggregateId, String payload) {}
}
`,
      },
    ],
    requirements: [
      'OrderService writes the order row and the outbox row in one @Transactional method. Do not call Kafka from there.',
      'The poller reads unpublished rows in id order with FOR UPDATE SKIP LOCKED so that two instances do not take the same row.',
      'publish waits for the broker ack with a timeout. A failure must throw, so the batch transaction rolls back and the rows are retried.',
      'The Kafka key is aggregate_id, so events for one order stay ordered within a partition.',
    ],
    steps: [
      '1. docker compose up -d. Wait until Postgres accepts connections.',
      '2. Implement publish in OutboxPoller (see the solution for the reference version).',
      '3. Start the app with mvn spring-boot:run and place three orders with curl.',
      '4. Read orders.events with kafka-console-consumer and check the JSON payloads.',
      '5. Stop Kafka, place one more order, check that the HTTP call still succeeds, then start Kafka and watch the row get published.',
    ],
    expected: 'Each POST returns the new order id. The outbox has no unpublished rows after the poller runs. While Kafka is down, the order is accepted and its outbox row stays unpublished.',
    tests: [
      'docker compose up -d -> services start. docker compose exec postgres pg_isready -U app -d app -> "accepting connections"',
      'mvn spring-boot:run -> log line "Started OutboxApplication"',
      'curl -s -X POST "localhost:8080/orders?userId=u1&symbol=ASELS&qty=5" -> 1 on a fresh database',
      'docker compose exec postgres psql -U app -d app -c "SELECT count(*) FROM outbox WHERE published_at IS NULL" -> 0 within 5 seconds',
      'docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders.events --from-beginning --max-messages 1 -> one JSON object with "orderId": 1',
      'docker compose stop kafka; curl -s -X POST "localhost:8080/orders?userId=u2&symbol=THYAO&qty=1" -> returns a new id (HTTP 200). The count query returns 1.',
      'docker compose start kafka; the count query returns 0 within about 15 seconds.',
    ],
    done: 'Orders are accepted while Kafka is down, and the outbox row is published once Kafka returns. You can explain why a failed send rolls back the whole batch, and why that makes some events appear twice.',
    advanced: 'When one send in a batch fails, the whole batch transaction rolls back. Rows sent before the failure are sent again on the next poll. Measure that window with the consumer count, then change the poller so it marks each row in its own transaction. Explain what that trades away.',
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
    private final String topic;
    private final int batchSize;

    public OutboxPoller(JdbcTemplate jdbc, KafkaTemplate<String, String> kafka,
                        @Value("\${outbox.topic}") String topic,
                        @Value("\${outbox.batch-size}") int batchSize) {
        this.jdbc = jdbc;
        this.kafka = kafka;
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
            publish(row);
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
    solutionNotes: 'The outbox row and the order row commit together, so no order exists without its event. The poller is at-least-once: a crash after a successful send and before the commit publishes the row again. Kafka keys by aggregate_id keep one order\'s events ordered. Consumers must dedupe by the outbox id or by a business key. A simple poller often reads the whole table, logs failed sends and carries on, and deletes rows in a separate call. This lab marks rows, bounds each batch, and fails the batch on a send error.',
  },
];
