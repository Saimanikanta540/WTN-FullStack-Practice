# Day 12 - Event-Driven Microservices using Apache Kafka

[Compatibility](#kafka-and-spring-kafka-compatibility) · [Kafka setup](#apache-kafka-setup-windows-kraft) · [Architecture](#microservices-architecture-diagram) · [Sequence diagram](#event-driven-sequence-diagram) · [Event contract](#studentregisteredevent-contract) · [Core concepts](#kafka-core-concepts) · [Verified results](#verified-test-results) · [Screenshot index](#screenshot-index)

## Objective

Add **event-driven asynchronous communication** using a native local **Apache Kafka `4.2.2` (KRaft mode)** broker alongside the Day 11 microservices. When a student is registered in `student-service`, a `StudentRegisteredEvent` is published to the `student-events` topic **after** the MySQL transaction commits. `marks-service` consumes the event asynchronously under consumer group `marks-service-group`, deduplicates by `eventId`, logs structured details, and exposes read-only event history endpoints — without replacing existing OpenFeign or Resilience4J behavior.

No ZooKeeper, Docker, JWT, Kubernetes, or frontend development are introduced in this exercise.

## Wipro Exercise Requirements

1. **Exercise 1:** Set up and start a local Apache Kafka broker (`localhost:9092`, KRaft mode).
2. **Exercise 2:** Create the `student-events` topic (`3` partitions, replication factor `1`).
3. **Exercise 3:** Create a Kafka Producer (`StudentEventProducer`) in `student-service`.
4. **Exercise 4:** Publish a `StudentRegisteredEvent` after successful `POST /students` (or `POST /api/students`) transaction commit.
5. **Exercise 5:** Create a Kafka Consumer (`StudentEventConsumer`) in `marks-service`.
6. **Exercise 6:** Receive, log, deduplicate, and expose consumed registration events via `GET /marks/events/**` (and `/api/marks/events/**`).
7. **Exercise 7:** Verify end-to-end workflow: `Student Registration → Producer → student-events → Consumer → Marks Service`.

## Technologies Used

- Java 21
- Spring Boot `4.2.1` & Spring Cloud `2026.0.0` (*Paddington*)
- Spring Boot Kafka Starter (`spring-boot-starter-kafka:4.2.1`) / `spring-kafka` `4.2.x`
- Apache Kafka **`4.2.2`** (Scala `2.13`, KRaft mode, installed outside Git at `C:\kafka\kafka_2.13-4.2.2`)
- Netflix Eureka, Spring Cloud Gateway Server WebFlux, OpenFeign, LoadBalancer
- Resilience4J `2.4.0` & Spring Boot Actuator
- Spring Data JPA (Hibernate) & MySQL 8.0 (`localhost:3306`)
- H2 (test scope), JUnit 5, Mockito, `MockMvc`, Maven Wrapper & Newman

## Kafka and Spring Kafka Compatibility

| Component | Version | Notes |
|---|---|---|
| **Spring Boot** | `4.2.1` | Modular starter **`spring-boot-starter-kafka`** required for auto-configuration |
| **Spring Kafka** | `4.2.x` | Managed by Spring Boot `4.2.1` |
| **Apache Kafka Broker** | **`4.2.2`** | Official KRaft-only binary at `C:\kafka\kafka_2.13-4.2.2` (outside Git repo) |
| **Serialization** | `StringSerializer` / `StringDeserializer` + Jackson 3 `ObjectMapper` | Pure UTF-8 JSON without deprecated Jackson 2 `JsonSerializer` or unrestricted Java class deserialization |

## Apache Kafka Setup (Windows KRaft)

Reusable PowerShell scripts are stored under [`kafka/scripts/`](kafka/scripts/) (see [`kafka/README.md`](kafka/README.md)):

- `setup-kafka.ps1` — writes `config\server-kraft.properties` (single-node `broker,controller`, `localhost:9092`, controller `9093`, `log.dirs=C:/kafka/data`) and formats KRaft storage **only if** `meta.properties` does not already exist.
- `start-kafka.ps1` — sets `KAFKA_HEAP_OPTS=-Xmx512M -Xms256M` (bypasses Windows 11's removed `wmic` command in `kafka-server-start.bat`) and starts the broker.
- `stop-kafka.ps1` — stops the broker.
- `create-topic.ps1` — creates `student-events` (`--if-not-exists`, `3` partitions, RF `1`).
- `verify-topic.ps1` — runs `kafka-topics.bat --describe`.
- `inspect-consumer-group.ps1` — inspects `marks-service-group` offsets and lag.

## Microservices Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Postman / Browser / Newman)"] --> GW["api-gateway (8080)"]
    Eureka["discovery-server (8761)"]

    GW -- "/api/students/**" --> S["student-service (8081)<br/>+ Resilience4J CB<br/>+ StudentEventProducer"]
    GW -- "/api/courses/**" --> C["course-service (8082)"]
    GW -- "/api/marks/**" --> M["marks-service (8083)<br/>+ OpenFeign<br/>+ StudentEventConsumer<br/>+ EventHistoryStore"]

    S -- "AFTER_COMMIT (key=studentId)" --> K[("Apache Kafka 4.2.2 (KRaft)<br/>localhost:9092<br/>topic: student-events (3P, RF=1)")]
    K -- "group: marks-service-group" --> M

    S -- "OpenFeign (CB protected)" --> C
    M -- "OpenFeign" --> S
    M -- "OpenFeign" --> C

    S --> SDB[("MySQL: studentdb")]
    C --> CDB[("MySQL: coursedb")]
    M --> MDB[("MySQL: marksdb")]

    S -.-> Eureka
    C -.-> Eureka
    M -.-> Eureka
    GW -.-> Eureka
```

## Event-Driven Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant Student as student-service (8081)
    participant DB as MySQL (studentdb)
    participant Kafka as Kafka (student-events)
    participant Marks as marks-service (8083)

    Client->>Student: POST /students
    Student->>DB: Save Student & COMMIT
    DB-->>Student: Committed (studentId)
    Student-->>Client: HTTP 201 Created
    Note over Student,Kafka: @TransactionalEventListener(AFTER_COMMIT)
    Student->>Kafka: Send StudentRegisteredEvent (key=studentId)
    Kafka-->>Student: Broker ACK (partition, offset)
    Kafka->>Marks: Deliver to marks-service-group
    Marks->>Marks: Validate, deduplicate by eventId, store in EventHistoryStore
    Client->>Marks: GET /marks/events/student/{studentId}
    Marks-->>Client: HTTP 200 (PROCESSED event metadata)
```

## Kafka Core Concepts

- **Topic (`student-events`):** Named append-only log stream holding student registration events.
- **Partitions (`3`):** Horizontal shards (`0`, `1`, `2`) enabling parallel consumption; message key (`studentId`) ensures deterministic partition routing per student.
- **Offsets:** Monotonically increasing sequence ID per partition tracking each message and consumer position.
- **Replication (`RF = 1`):** Number of broker copies per partition (1 for local single-node KRaft).
- **Consumer Group (`marks-service-group`):** Tracks committed offsets across partitions so restarted consumers pick up missed events without re-reading already committed ones.
- **Consumer Lag:** `LOG-END-OFFSET - CURRENT-OFFSET`; `0` means `marks-service` is fully caught up.

## `StudentRegisteredEvent` Contract

Published as UTF-8 JSON (no passwords, emails, or unnecessary PII):

```json
{
  "eventId": "d2cc778c-40ff-42d3-950c-4b8cce14780c",
  "eventType": "STUDENT_REGISTERED",
  "eventVersion": 1,
  "studentId": 25,
  "studentName": "Day12 Kafka Student",
  "department": "CSE",
  "occurredAt": "2026-12-26T14:57:14.123Z"
}
```

## Synchronous vs. Asynchronous (OpenFeign vs. Kafka)

| Aspect | OpenFeign (Synchronous) | Apache Kafka (Asynchronous) |
|---|---|---|
| Coupling | Caller waits for target service to be online | Producer publishes to broker even if consumer is down |
| Use Case in Day 12 | `GET /marks/{id}/details`, `GET /students/{id}/course/{cid}` (immediate response required) | `POST /students` → `STUDENT_REGISTERED` event notification |
| Outage behavior | Protected by Resilience4J circuit breaker / `503` | Consumer downtime buffers messages in Kafka until restart |

## Transaction & Delivery Guarantees

- **After-commit publishing:** `StudentService` emits an internal `StudentRegisteredDomainEvent`, and `StudentEventProducer` listens with `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`. Invalid (`400`), duplicate (`409`), rolled-back, `GET`, `PUT`, and `DELETE` requests **never** publish events.
- **Not atomic with Kafka:** If MySQL commits successfully while Kafka is unavailable, the student remains saved (`HTTP 201`) and the producer logs `[KAFKA PRODUCER FAILED]`. No transactional outbox is implemented — **previously failed events are not automatically retried after Kafka recovers**.
- **At-least-once + demo deduplication:** `EventHistoryStore` keeps up to `200` events in memory (thread-safe, bounded) and ignores duplicate `eventId`s. It resets on restart and does **not** guarantee exactly-once delivery. Marks records are **never** auto-created from registration events.

## Port & Database Configuration

| Component | Port | Database / Storage | Env Variables |
|---|---:|---|---|
| Apache Kafka (KRaft) | `9092` (controller `9093`) | `C:\kafka\data` | `KAFKA_HEAP_OPTS` |
| `discovery-server` | `8761` | *(none)* | — |
| `api-gateway` | `8080` *(live test: `18080`)* | *(none)* | — |
| `student-service` | `8081` | `studentdb` | `DB_USERNAME`, `DB_PASSWORD`, `KAFKA_BOOTSTRAP_SERVERS` |
| `course-service` | `8082` | `coursedb` | `DB_USERNAME`, `DB_PASSWORD` |
| `marks-service` | `8083` | `marksdb` | `DB_USERNAME`, `DB_PASSWORD`, `KAFKA_BOOTSTRAP_SERVERS`, `KAFKA_CONSUMER_GROUP` |

## Application Startup Instructions

Start in this exact order (separate PowerShell terminals):

```powershell
# 1. Apache Kafka (KRaft, port 9092)
& D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\kafka\scripts\start-kafka.ps1

# 2. Ensure topic exists (once)
& D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\kafka\scripts\create-topic.ps1

# 3. Eureka Discovery Server (8761)
cd D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\discovery-server; .\mvnw.cmd spring-boot:run

# 4. Student Service (8081)
cd D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\student-service; .\mvnw.cmd spring-boot:run

# 5. Course Service (8082)
cd D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\course-service; .\mvnw.cmd spring-boot:run

# 6. Marks Service (8083)
cd D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\marks-service; .\mvnw.cmd spring-boot:run

# 7. API Gateway (8080)
cd D:\WTN-FullStack-Practice\Day-12-Apache-Kafka\api-gateway; .\mvnw.cmd spring-boot:run
```

## Event History Endpoints (Read-Only)

| Direct (`8083`) | Through Gateway (`8080`) | Description |
|---|---|---|
| `GET /marks/events` | `GET /api/marks/events` | List consumed events (newest first) |
| `GET /marks/events/{eventId}` | `GET /api/marks/events/{eventId}` | Get single event (`404` if missing) |
| `GET /marks/events/student/{studentId}` | `GET /api/marks/events/student/{studentId}` | List events for a student |

**Example event response (`HTTP 200`):**
```json
{
  "eventId": "d2cc778c-40ff-42d3-950c-4b8cce14780c",
  "eventType": "STUDENT_REGISTERED",
  "eventVersion": 1,
  "studentId": 25,
  "studentName": "Day12 Kafka Student",
  "department": "CSE",
  "topic": "student-events",
  "partition": 0,
  "offset": 0,
  "processedAt": "2026-12-26T14:57:14.770889400Z",
  "status": "PROCESSED"
}
```

## Postman Collection Import Instructions

Exported Collection v2.1 file: [`postman/Day-12-Apache-Kafka.postman_collection.json`](postman/Day-12-Apache-Kafka.postman_collection.json) (**WTN Day 12 | Apache Kafka** — 11 folders, 29 requests).

- Uses bounded async polling in `Kafka Consumer Verification` to wait for `STUDENT_REGISTERED` delivery.
- Controlled outage scenarios (stopping `marks-service` or Kafka) are executed separately from the normal run (see below).

## Verified Test Results

Executed on **26 December 2026** against live Apache Kafka `4.2.2` (KRaft) and MySQL 8.0 (`localhost:3306`).

> **Port disclosure:** Pre-existing unrelated `java` PID `8156` occupied port `8080` and was left untouched. `api-gateway` ran live with `--server.port=18080` and Newman ran with `--env-var gatewayBaseUrl=http://localhost:18080`. Both `application.yml` and the exported Postman collection remain configured to **`http://localhost:8080`**.

### 1. Maven Tests (Broker-Independent / Mocked Kafka & Feign)

| Application | Tests | Failures | Errors | Skipped |
|---|---:|---:|---:|---:|
| `discovery-server` | 1 | 0 | 0 | 0 |
| `api-gateway` | 3 | 0 | 0 | 0 |
| `student-service` (`StudentServiceApplicationTests` 5 + `CourseCircuitBreakerTest` 1 + `StudentEventProducerTest` 2) | 8 | 0 | 0 | 0 |
| `course-service` | 3 | 0 | 0 | 0 |
| `marks-service` (`MarksServiceApplicationTests` 5 + `StudentEventConsumerTest` 3) | 8 | 0 | 0 | 0 |
| **Total** | **23** | **0** | **0** | **0** |

Surefire reports preserved in `postman/results/surefire/`.

### 2. Kafka Topic & Consumer Group CLI Evidence

- **Topic (`student-events`, [`kafka-topic-describe.txt`](postman/results/kafka-topic-describe.txt)):** `PartitionCount: 3`, `ReplicationFactor: 1`, `Leader: 1`, `Isr: 1` on partitions `0`, `1`, and `2`.
- **Consumer Group (`marks-service-group`, [`kafka-consumer-group.txt`](postman/results/kafka-consumer-group.txt)):** Partition `0` (`1/1`, lag `0`), Partition `1` (`1/1`, lag `0`), Partition `2` (`0/0`, lag `0`) right after Newman.
- **Diagnostic console consumer (`diagnostic-inspector-group`, [`kafka-topic-messages.txt`](postman/results/kafka-topic-messages.txt)):** `4` total `STUDENT_REGISTERED` events persisted in topic.

### 3. Live Newman Collection Run

- **Requests:** **29 collection requests** (`30` HTTP executions including 1 async poll) — **0 failed**
- **Assertions:** **40 passed, 0 failed** (`6.2s`, avg `125ms`)
- **Reports:** [`newman.xml`](postman/results/newman.xml) · [`newman.txt`](postman/results/newman.txt) · [`summary.json`](postman/results/summary.json) *(response bodies stripped for privacy)*

### 4. End-to-End Scenarios (Live Broker)

- **Events published:** **4 ACKed** (`studentId` `25` → P0/O0, `26` → P1/O0, `27` → P0/O1, `29` → P2/O0) + **1 expected failure while broker down** (`studentId` `28`) — [`producer-evidence.txt`](postman/results/producer-evidence.txt).
- **Events consumed:** **4 processed** — [`consumer-evidence.txt`](postman/results/consumer-evidence.txt).
- **Scenario C (Consumer stopped → restart, [`scenario-c-consumer-recovery.txt`](postman/results/scenario-c-consumer-recovery.txt)):** `studentId=27` registered while `marks-service` was stopped; after restart, event `ce18d3f6-a017-4553-8013-681e9bf555bd` was consumed (`partition=0`, `offset=1`, `PROCESSED`).
- **Scenario D & E (Invalid `400` / Duplicate `409`):** Verified zero events published.
- **Scenario F (Broker stopped → restart, [`scenario-f-broker-outage.txt`](postman/results/scenario-f-broker-outage.txt)):** `studentId=28` saved to MySQL (`201`) while Kafka stopped; producer logged `[KAFKA PRODUCER FAILED]`. After Kafka restarted, `studentId=29` published and consumed (`partition=2`, `offset=0`, `PROCESSED`).
- **Scenario G (Duplicate event detection):** Verified in `StudentEventConsumerTest` (demo-level in-memory `eventId` check).

### 5. Database Preservation

Saved in [`postman/results/db-verification.txt`](postman/results/db-verification.txt): `studentdb.students` = **12 rows preserved**, `coursedb.courses` = `0`, `marksdb.marks` = `0`.

## Screenshot Index & Blockers

- **Postman workspace sync:** **Blocked** — no Postman MCP plugin connected in this session (only `StitchMCP` configured locally).
- **GUI screenshots (`0 / 29` captured):** **Blocked** — no Windows Desktop GUI automation / screenshot tool available (nothing fabricated). All 12 subfolders created under `screenshots/`: `kafka-broker/`, `kafka-topics/`, `producer/`, `consumer/`, `student-service/`, `course-service/`, `marks-service/`, `gateway/`, `event-history/`, `failure-recovery/`, `eureka/`, `collection-runner/`.

## Current Limitations

- In-memory `EventHistoryStore` and `eventId` deduplication reset when `marks-service` restarts.
- No transactional outbox / dead-letter topic: events failing while Kafka is completely unreachable are logged, not automatically replayed.
- Single-node KRaft broker (`RF = 1`, no broker-level fault tolerance).
- Host PID `8156` occupied port `8080` during automated verification.
