# Exercise 2 — Spring Boot Exception Analysis (Genuine Logs)

All five exceptions below come from **actual logs or errors encountered in this repository** (Day-05, Day-10, and Day-12). Zero fabricated stack traces.

---

## Exception 1 — Gateway `AnnotatedConnectException: Connection refused`

- **Source of evidence:** [Day-10 `gateway-startup.log`](../../../Day-10-API-Gateway/postman/results/gateway-startup.log) lines 87–143, [Day-10 `eureka-startup.log`](../../../Day-10-API-Gateway/postman/results/eureka-startup.log), [Day-10 `outage-test.txt`](../../../Day-10-API-Gateway/postman/results/outage-test.txt).
- **Original exception (verbatim sanitized excerpt):**
  ```text
  2026-12-25T22:12:34.548+05:30 ERROR 27796 --- [api-gateway] [ctor-http-nio-4] b.w.a.e.AbstractErrorWebExceptionHandler : [e964d3df-41]  500 Server Error for HTTP GET "/api/courses"
  io.netty.channel.AbstractChannel$AnnotatedConnectException: Connection refused: getsockopt: /172.30.208.1:8082
  Caused by: java.net.ConnectException: Connection refused: getsockopt
  ```
- **AI-generated explanation:** Reactor Netty attempted a TCP connection to `172.30.208.1:8082` because the Gateway's LoadBalancer still resolved a cached `COURSE-SERVICE` entry whose port was closed. Because `api-gateway` has no custom error handler or Gateway-level circuit breaker, `AbstractErrorWebExceptionHandler` surfaced `ConnectException` as **`HTTP 500`**.
- **Possible causes:** (a) Force-killed downstream without graceful Eureka deregister, (b) LoadBalancer cache TTL holding a stale IP/port, (c) downstream JVM still booting (HikariCP/JPA not yet listening).
- **Confirmed root cause:** All three combined! `course-service` was force-stopped around `22:12:14`; Eureka did **not** evict `COURSE-SERVICE/course-service:8082` until **`22:12:42.654`** (8 seconds after the first failed request); during restart at `22:12:48.754` and `22:12:53.421`, the Gateway still routed to the unready port.
- **Why Student Service's Resilience4J CB does not protect `/api/courses`:** The `courseService` circuit breaker lives inside `student-service` and only wraps `GET /students/{s}/course/{c}` → `CourseClient`. Direct `GET /api/courses` flows `Client → api-gateway → course-service`, completely bypassing `student-service`.
- **Recommended solution:** Add a Gateway-level `CircuitBreaker` filter or custom `ErrorWebExceptionHandler` mapping `ConnectException` to `503 Service Unavailable` with fallback JSON, plus explicit connect/response timeouts (deferred to Day-14).
- **Actual verification:** Confirmed `marks-service` returned `503` on the same outage because its `GlobalExceptionHandler` explicitly translates `FeignException` connection errors.
- **Remaining limitations:** Direct `/api/courses` calls during brief eviction windows still surface `500` until a Gateway error handler or CB is added.

---

## Exception 2 — Kafka Dependency & Auto-Configuration (`No qualifying bean of type KafkaTemplate`)

- **Source of evidence:** Day-12 build/live-run verification (`student-service` & `marks-service` initially declared `org.springframework.kafka:spring-kafka` without Spring Boot 4's modular starter).
- **Original error:** `No qualifying bean of type 'org.springframework.kafka.core.KafkaTemplate<java.lang.String, java.lang.String>' available` in `student-service`; `marks-service` started without registering `marks-service-group`.
- **AI-generated explanation:** In Spring Boot `4.x`, auto-configuration is modularized per starter. Declaring raw `org.springframework.kafka:spring-kafka` provides client classes on the classpath, **not** the Spring Boot auto-configuration module (`spring-boot-kafka` / `spring-boot-starter-kafka`) that creates `ProducerFactory`, `KafkaTemplate`, `ConsumerFactory`, and `@KafkaListener` container factories from `spring.kafka.*` properties.
- **Confirmed root cause:** Missing `org.springframework.boot:spring-boot-starter-kafka` in both `student-service/pom.xml` and `marks-service/pom.xml`.
- **Recommended solution & actual verification:** Replaced `org.springframework.kafka:spring-kafka` with `org.springframework.boot:spring-boot-starter-kafka` in both POMs, ran `mvn clean package`, and verified `student-service` ACKed 4 events and `marks-service-group` consumed all 4 (`lag = 0`).
- **Remaining limitations:** Note that Spring Boot `4.2.1` brings `kafka-clients 4.4.0` (seen in `student-8081.log`) talking to Kafka broker `4.2.2`; monitor client/broker protocol compatibility on upgrades.

---

## Exception 3 — Port `8080` Already in Use

- **Source of evidence:** Host port check in Day-10, Day-11, Day-12, and Day-13 (`Get-NetTCPConnection -LocalPort 8080 -State Listen` → `PID=8156`, `java.exe`).
- **Original error:** Port `8080` unavailable for binding (`WebServerException: Port 8080 was already in use` if started without override).
- **AI-generated explanation:** Only one socket can bind wildcard `0.0.0.0:8080` (or `:::8080`) on Windows. An existing unrelated Java process owns port `8080`.
- **Confirmed root cause:** Pre-existing unrelated `java.exe` (`PID 8156`) is actively listening on port `8080`.
- **Safe debugging steps:**
  ```powershell
  Get-NetTCPConnection -LocalPort 8080 -State Listen
  Get-CimInstance Win32_Process -Filter "ProcessId = 8156" | Select-Object ProcessId, Name, CommandLine
  ```
- **Why not terminate PID `8156`:** Without owner approval, terminating an unknown process risks killing an unrelated application or user tool.
- **Recommended solution & actual verification:** Keep default `server.port: 8080` in `api-gateway/src/main/resources/application.yml` and pass `--server.port=18080` at runtime with Newman `--env-var gatewayBaseUrl=http://localhost:18080`. Verified healthy in Day-10, Day-11, Day-12, and Day-13.
- **Remaining limitations:** Live URL differs temporarily (`18080`) while PID `8156` occupies `8080`.

---

## Exception 4 — Database Connection Access Denied (`AuthException` / ErrorCode `1045`)

- **Source of evidence:** Earlier session error recorded when launching Day-05 (`day05-spring-testing`) before `DB_PASSWORD` matched MySQL `root@localhost`.
- **Original exception (verbatim excerpt):**
  ```text
  org.hibernate.exception.AuthException: Unable to obtain isolated JDBC connection [Access denied for user 'root'@'localhost' (using password: YES)] [n/a]
  WARN ... HHH000247: ErrorCode: 1045, SQLState: 28000
  Caused by: java.sql.SQLException: Access denied for user 'root'@'localhost' (using password: YES)
  ```
- **AI-generated explanation:** MySQL server is reachable on `localhost:3306`, **but** rejected the username/password handshake (`SQLState 28000`, MySQL error `1045`).
- **Possible causes:** Wrong `DB_PASSWORD` value, unset env var, wrong `DB_USERNAME`, missing host grant for `user@localhost`, or stale shell session not seeing a newly set User env var.
- **Confirmed root cause:** Mismatched/unloaded `DB_PASSWORD` credential against `root@localhost` (resolved by setting the Windows User env var `DB_PASSWORD` and reading it in the shell — never hardcoding in `application.properties`).
- **Actual verification:** Confirmed `student-service`, `course-service`, and `marks-service` connect cleanly to `studentdb`, `coursedb`, and `marksdb` via `${DB_USERNAME:root}` and `${DB_PASSWORD}`. (Valid credentials were **not** altered in Day-13.)
- **Remaining limitations:** If a new terminal is launched without `DB_PASSWORD` in its environment, startup fails fast as intended (secure-by-default).

---

## Exception 5 — Kafka Broker Unavailable (`Connection to node 1 could not be established`)

- **Source of evidence:** [Day-12 `student-8081.log`](../../../Day-12-Apache-Kafka/postman/results/student-8081.log) & [Day-12 `producer-evidence.txt`](../../../Day-12-Apache-Kafka/postman/results/producer-evidence.txt).
- **Original exception (verbatim excerpt):**
  ```text
  2026-12-26T20:28:08.761+05:30 WARN 26720 --- [student-service] [vice-producer-1] org.apache.kafka.clients.NetworkClient : Connection to node 1 (localhost/127.0.0.1:9092) could not be established. Node may not be available.
  2026-12-26T20:28:16.965+05:30 ERROR 26720 --- [student-service] [vice-producer-1] c.w.s.event.StudentEventProducer : [KAFKA PRODUCER FAILED] eventId=0bf2bb86-a7df-4b79-a127-05b88da3acfd studentId=28 topic=student-events reason=Failed to send
  ```
- **AI-generated explanation:** Because `StudentEventProducer` uses `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)`, the MySQL `INSERT` committed **before** Kafka was contacted. When Kafka went down, `POST /api/students` still returned `HTTP 201` (`studentId=28`), while the async Kafka send timed out after `delivery.timeout.ms=5000` / `request.timeout.ms=3000`.
- **Confirmed root cause:** Intentional broker outage during Day-12 Scenario F combined with non-atomic dual-write (MySQL + Kafka without a transactional outbox).
- **Actual verification:** After Kafka restarted, `studentId=29` published & consumed cleanly (`P2/O0`), confirming broker recovery — while `studentId=28`'s failed event was **not** automatically replayed.
- **Recommended solution:** Implement a **Transactional Outbox** table (insert event row inside the same MySQL transaction as `students`, relay via background poller/Debezium) — **deferred** (requires schema change + scheduler approval).
- **Remaining limitations:** Brief Kafka outages during `POST /students` can lose registration events until an outbox is added.
