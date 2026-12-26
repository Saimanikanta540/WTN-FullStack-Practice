# Exercise 4 — AI-Assisted Spring Boot Code Review Report

Reviewed the copied Day-12 implementation across `student-service`, `course-service`, `marks-service`, and `api-gateway`. Every finding below was **verified directly against source code and MySQL schema metadata** — zero invented findings.

## Findings Summary by Severity

| Severity | Count | Implemented in Day-13 | Deferred |
|---|---:|---:|---:|
| Critical | **0** | 0 | 0 |
| High | **2** (`CR-01`, `CR-02`) | 2 | 0 |
| Medium | **5** (`CR-03`, `CR-05`, `CR-06`, `CR-07`, `CR-08`) | 1 | 4 |
| Low | **4** (`CR-04`, `CR-09`, `CR-10`, `CR-11`) | 2 | 2 |
| **Total** | **11** | **5** | **6** |

---

## Verified Findings

### `CR-01` — **High** — `GlobalExceptionHandler` turns `405` / `415` / `404` into `500` and swallows stack traces
- **Files:** `student-service/.../GlobalExceptionHandler.java:56-59`, `course-service/.../GlobalExceptionHandler.java:56-59`, `marks-service/.../GlobalExceptionHandler.java:73-76`
- **Existing implementation:** Catch-all `@ExceptionHandler(Exception.class)` intercepted `HttpRequestMethodNotSupportedException`, `HttpMediaTypeNotSupportedException`, and `NoResourceFoundException`, returning `HTTP 500` with zero logging.
- **Recommendation:** Add explicit handlers for `405`, `415`, and `404`, and log unexpected exceptions with SLF4J `log.error(...)` while keeping generic JSON response messages.
- **Status:** **Implemented** across all three services + regression tests added.

### `CR-02` — **High** — Database transactions held open across remote OpenFeign HTTP calls
- **Files:** `student-service/.../StudentService.java:31-35`, `marks-service/.../MarksService.java:70-108`
- **Existing implementation:** `@Transactional(readOnly = true)` wrapped `getStudentWithCourse` and `getMarksDetails`; `@Transactional` wrapped `createMarks` and `updateMarks` while executing remote OpenFeign calls (up to 3s+ timeouts each).
- **Problem:** Holds HikariCP JDBC connections idle waiting on network I/O — under downstream latency or outage, the connection pool can exhaust and stall unrelated endpoints.
- **Recommendation:** Remove `@Transactional` from methods performing remote HTTP calls so repository queries/writes acquire and release connections quickly.
- **Status:** **Implemented** in `StudentService.getStudentWithCourse` and `MarksService.{getMarksDetails, createMarks, updateMarks}`.

### `CR-03` — **Medium** — Duplicated OpenFeign exception-mapping logic
- **File:** `marks-service/.../MarksService.java:112-146`
- **Existing implementation:** `fetchStudent` and `fetchCourse` duplicated identical `null` checks and `FeignException` → `RemoteResourceNotFoundException` / `RemoteServiceUnavailableException` catch blocks.
- **Recommendation:** Extract a single generic private helper `executeRemoteCall(...)`.
- **Status:** **Implemented**.

### `CR-04` — **Low** — Unused import & inline 404 JSON map in `MarksEventController`
- **File:** `marks-service/.../event/MarksEventController.java:3, 39-47`
- **Existing implementation:** Unused `MarksNotFoundException` import and hand-built `LinkedHashMap` for `404` using raw path concatenation instead of `GlobalExceptionHandler`.
- **Recommendation:** Remove unused import, introduce `EventNotFoundException`, and throw it so `GlobalExceptionHandler` produces uniform JSON error responses.
- **Status:** **Implemented**.

### `CR-05` — **Medium** — No `UNIQUE` DB constraint on `studentdb.students.email`
- **Files:** `student-service/.../StudentService.java:51-53`, live schema `studentdb.students`
- **Verified evidence:** `information_schema.TABLE_CONSTRAINTS` shows only `PRIMARY`, `FKalgc...`, `FKefnn...`, and `UKopab...` (`address_id`). Concurrent duplicate POSTs can race past `existsByEmailIgnoreCase`.
- **Status:** **Deferred** — requires schema migration approval (`ALTER TABLE`) before modifying shared `studentdb`.

### `CR-06` — **Medium** — Kafka dual-write has no transactional outbox
- **File:** `student-service/.../event/StudentEventProducer.java:75-79`
- **Verified evidence:** Day-12 Scenario F proved `studentId=28` saved (`HTTP 201`) while Kafka was down and logged `[KAFKA PRODUCER FAILED]` without auto-replay.
- **Status:** **Deferred** — transactional outbox requires a new DB table + relay scheduler (outside Day-13 scope without approval).

### `CR-07` — **Medium** — Consumer uses `enable-auto-commit=true` with no dead-letter topic (DLT)
- **Files:** `marks-service/src/main/resources/application.properties:34`, `StudentEventConsumer.java:43-67`
- **Problem:** Malformed/unsupported events are safely logged without poison-pill retry loops, but auto-commit discards them permanently with no audit/DLT queue.
- **Status:** **Deferred** — DLT/manual ack adds broker topic & error-handler infrastructure suitable for production hardening.

### `CR-08` — **Medium** — OpenAPI/Swagger not integrated into microservices
- **Evidence:** Day-06 uses `springdoc-openapi-starter-webmvc-ui:3.2.1` on the monolith; none of the Day-12/13 microservices declare Springdoc.
- **Status:** **Deferred** — tracked in Exercise 5 (`BACKEND_READINESS_CHECKLIST.md`) for Day-14 consolidation.

### `CR-09` — **Low** — Inconsistent Eureka / LoadBalancer refresh settings in `course-service`
- **File:** `course-service/src/main/resources/application.properties:15-21`
- **Problem:** Missing `eureka.client.registry-fetch-interval-seconds=5` and `spring.cloud.loadbalancer.cache.ttl=2s` present in all sibling services.
- **Status:** **Implemented**.

### `CR-10` — **Low** — Direct `new ObjectMapper()` instantiation & hardcoded default URLs
- **Files:** `StudentEventProducer.java:33`, `StudentEventConsumer.java:28`, `application.properties` (`localhost:3306`, `localhost:8761`)
- **Problem:** Harder to share Jackson configuration or deploy across non-localhost hosts without `${DB_URL}`/`${EUREKA_SERVER_URL}` env overrides.
- **Status:** **Deferred** — low operational impact for local lab; constructor injection kept simple to preserve existing unit-test instantiation.

### `CR-11` — **Low** — `EventHistoryStore` bounded eviction tradeoff & Gateway `ConnectException -> 500`
- **Files:** `marks-service/.../event/EventHistoryStore.java:25-30`, `api-gateway/src/main/resources/application.yml`
- **Observation:** After `maxSize=200` events, evicted `eventId`s would no longer be flagged as duplicates (expected for an in-memory demo store). Gateway lacks custom `ErrorWebExceptionHandler` for `ConnectException -> 503` and explicit HTTP client timeouts.
- **Status:** **Deferred** — documented for Day-14.

## Security & Logging Positive Checks (Verified Clean)
- No hardcoded DB passwords anywhere (`${DB_USERNAME:root}` / `${DB_PASSWORD}`).
- `StudentRegisteredEvent` omits `email`, credentials, and PII.
- `StudentEventProducer` and `StudentController` do not log request bodies or emails.
- `server.error.include-stacktrace=never` configured in all three microservices.
- `EventHistoryStore` is thread-safe (`synchronized` on all methods).
