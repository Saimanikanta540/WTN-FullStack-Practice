# Day 13 — GenAI and Backend Evaluation

[Objective](#objective) · [Exercises](#wipro-exercise-requirements) · [AI Usage](#ai-tool-used-and-verification-methodology) · [Improvements](#implemented-improvements) · [Verified Results](#verified-test-results) · [SQL Summary](#sql-execution-results) · [GenAI Metrics](#genai-evaluation-metrics) · [Readiness](#backend-mini-project-readiness) · [Blockers](#remaining-blockers)

## Objective

Demonstrate practical **Generative AI-assisted backend engineering** on the Day-12 Student Management Microservices stack (`discovery-server`, `api-gateway`, `student-service`, `course-service`, `marks-service`, and Apache Kafka `4.2.2`). Use AI to generate REST API test cases, explain/debug genuine Spring Boot exceptions, generate/verify MySQL queries, perform a grounded code review, implement minimal verified improvements, and assess readiness for **Day-14-Backend-Mini-Project** — without integrating an external LLM API or modifying Day-01 through Day-12.

> **Engineering Principle:** Generative AI accelerates analysis, testing, and debugging, **but never replaces execution, schema inspection, automated tests, or human engineering judgment.**

## Wipro Exercise Requirements

1. **Exercise 1 — GenAI REST API Test Case Generation:** [`genai/01-api-test-generation/`](genai/01-api-test-generation/) (`PROMPT.md`, `AI_GENERATED_TEST_CASES.md`, `TEST_CASE_MATRIX.md`, `VERIFIED_RESULTS.md`).
2. **Exercise 2 — GenAI Exception Explanation & Debugging:** [`genai/02-exception-debugging/`](genai/02-exception-debugging/) (`PROMPTS.md`, `EXCEPTION_ANALYSIS.md`, `DEBUGGING_GUIDE.md`, `VERIFIED_FIXES.md`).
3. **Exercise 3 — GenAI SQL Query Generation & Verification:** [`genai/03-sql-generation/`](genai/03-sql-generation/) (`PROMPTS.md`, `GENERATED_QUERIES.sql`, `VERIFIED_QUERIES.sql`, `QUERY_RESULTS.md`, `QUERY_EXPLANATIONS.md`).
4. **Exercise 4 — AI-Assisted Spring Boot Code Review:** [`genai/04-code-review/`](genai/04-code-review/) (`PROMPTS.md`, `CODE_REVIEW_REPORT.md`, `IMPROVEMENT_PLAN.md`, `BEFORE_AFTER_COMPARISON.md`).
5. **Exercise 5 — Backend Mini-Project Readiness:** [`genai/06-backend-readiness/BACKEND_READINESS_CHECKLIST.md`](genai/06-backend-readiness/BACKEND_READINESS_CHECKLIST.md).
6. **GenAI Evaluation:** [`genai/05-evaluation/`](genai/05-evaluation/) (`GENAI_EVALUATION_REPORT.md`, `AI_OUTPUT_VALIDATION.md`, `LESSONS_LEARNED.md`).

## AI Tool Used and Verification Methodology

- **AI Assistant:** In-session Antigravity / Codex-style assistant (no external LLM API, no credentials or real student PII shared).
- **Methodology:** Inspect actual source code/schemas → capture prompt & AI output → validate every assumption against real code, MySQL `8.0`, Maven `MockMvc`/Mockito, and live Newman runs → separate **Accepted/Implemented**, **Corrected**, **Rejected**, and **Deferred** recommendations.

## Microservices Architecture & Technologies

Java 21 · Spring Boot `4.2.1` · Spring Cloud `2026.0.0` (*Paddington*) · Spring Data JPA · MySQL `8.0` (`studentdb`, `coursedb`, `marksdb`) · Netflix Eureka (`8761`) · Spring Cloud Gateway WebFlux (`8080`, live override `18080`) · OpenFeign · LoadBalancer · Resilience4J `2.4.0` · Apache Kafka `4.2.2` (KRaft, `9092`, `student-events` 3P/RF 1) · Actuator · JUnit 5 · Mockito · `MockMvc` · Maven · Newman.

## Implemented Improvements (From Verified Code Review)

| ID | Severity | Change Implemented in `Day-13-GenAI-Evaluation` |
|---|---|---|
| `CR-01` | High | Added explicit `405` (`HttpRequestMethodNotSupportedException`), `415` (`HttpMediaTypeNotSupportedException`), `404` (`NoResourceFoundException`) handlers + SLF4J `log.error` in `GlobalExceptionHandler` across `student-service`, `course-service`, and `marks-service` (previously returned `500` silently). |
| `CR-02` | High | Removed `@Transactional` wrapping remote OpenFeign calls in `StudentService.getStudentWithCourse` and `MarksService.{getMarksDetails, createMarks, updateMarks}` so HikariCP connections are not held idle across HTTP I/O. |
| `CR-03` | Medium | Extracted reusable `executeRemoteCall(...)` helper in `MarksService` to eliminate duplicated `FeignException` mapping. |
| `CR-04` | Low | Removed unused import and inline `LinkedHashMap` in `MarksEventController`; introduced `EventNotFoundException` for uniform `404` JSON responses. |
| `CR-09` | Low | Aligned `eureka.client.registry-fetch-interval-seconds=5` and `spring.cloud.loadbalancer.cache.ttl=2s` in `course-service/src/main/resources/application.properties`. |

Deferred with justification (`CR-05`–`CR-08`, `CR-10`, `CR-11`): DB `UNIQUE(email)` migration, transactional outbox, Kafka DLT/manual ack, OpenAPI/Swagger consolidation (Day-14), `ObjectMapper`/env-URL overrides, and Gateway `ConnectException -> 503` handler. Full diff narrative: [`BEFORE_AFTER_COMPARISON.md`](genai/04-code-review/BEFORE_AFTER_COMPARISON.md).

## Startup & Configuration

Start in order (reuses `C:\kafka\kafka_2.13-4.2.2`, `DB_USERNAME`, `DB_PASSWORD`, and `KAFKA_BOOTSTRAP_SERVERS=localhost:9092`):
1. Kafka (`9092`): `& .\kafka\scripts\start-kafka.ps1` (ensure `student-events` exists via `create-topic.ps1`)
2. `discovery-server` (`8761`)
3. `student-service` (`8081` — `studentdb`)
4. `course-service` (`8082` — `coursedb`)
5. `marks-service` (`8083` — `marksdb`)
6. `api-gateway` (`8080`, or `--server.port=18080` if host port `8080` is occupied)

## Postman Collection Import Instructions

Exported Collection v2.1: [`postman/Day-13-GenAI-Evaluation.postman_collection.json`](postman/Day-13-GenAI-Evaluation.postman_collection.json) (**WTN Day 13 | GenAI Backend Evaluation** — **10 folders, 45 requests**, default `gatewayBaseUrl=http://localhost:8080`, zero credentials/tokens).

Run folders in order with **No Environment** (pass `--env-var gatewayBaseUrl=http://localhost:18080` in Newman when using the temporary port override).

## Verified Test Results

Executed **26 December 2026** against live MySQL `8.0`, Apache Kafka `4.2.2`, and all five Day-13 services (`api-gateway` on temporary `--server.port=18080` because pre-existing unrelated `java.exe` PID `8156` occupied `8080`). All started ports (`9092`, `9093`, `8761`, `8081–8083`, `18080`) were cleanly stopped afterward.

### Maven Regression Tests (Day-12 vs. Day-13)

| Service | Day-12 | Day-13 | Failures | Skipped |
|---|---:|---:|---:|---:|
| `discovery-server` | 1 | **1** | 0 | 0 |
| `api-gateway` | 3 | **3** | 0 | 0 |
| `student-service` | 8 | **10** | 0 | 0 |
| `course-service` | 3 | **4** | 0 | 0 |
| `marks-service` | 8 | **10** | 0 | 0 |
| **Total** | **23** | **28** (`+5`) | **0** | **0** |

See [`maven-summary.txt`](postman/results/maven-summary.txt), [`surefire/`](postman/results/surefire/), and [`regression-comparison.md`](postman/results/regression-comparison.md).

### Live Newman Run (All 45 Requests)

- **Requests:** **45 executed, 0 failed**
- **Assertions:** **76 passed, 0 failed** (`21s`, avg `369ms`, min `28ms`, max `5.7s`)
- **Kafka regression:** `studentId=30` ACKed (`eventId=403b96dc-492e-4a1a-98dd-837df61c7b8a`, P0/O2), consumed in `261 ms`, `marks-service-group` lag `0` on all 3 partitions ([`producer-evidence.txt`](postman/results/producer-evidence.txt), [`consumer-evidence.txt`](postman/results/consumer-evidence.txt), [`kafka-consumer-group.txt`](postman/results/kafka-consumer-group.txt)).
- **Resilience4J regression:** `courseService` CB `CLOSED`, `bufferedCalls=1`, `failedCalls=0`, `notPermittedCalls=0` ([`resilience4j-circuitbreakers.json`](postman/results/resilience4j-circuitbreakers.json)).
- **Reports:** [`newman.txt`](postman/results/newman.txt) · [`newman.xml`](postman/results/newman.xml) · [`summary.json`](postman/results/summary.json) *(response bodies stripped for privacy)*.

### Database Preservation

| Table | Before | After |
|---|---:|---:|
| `studentdb.students` | **12** | **12** |
| `coursedb.courses` | **0** | **0** |
| `marksdb.marks` | **0** | **0** |

Evidence: [`db-verification-before.txt`](postman/results/db-verification-before.txt) · [`db-verification-after.txt`](postman/results/db-verification-after.txt).

## SQL Execution Results

- **24 / 24** read-only queries executed cleanly on MySQL `8.0` (`exit=0`) — [`sql-execution-output.txt`](postman/results/sql-execution-output.txt).
- **22 / 24 (`91.7%`)** semantically exact on first attempt; **2 refined** in [`VERIFIED_QUERIES.sql`](genai/03-sql-generation/VERIFIED_QUERIES.sql) (`Q02`: `'Computer Science'` vs `'CSE'`; `Q17`: tie-safe subquery instead of `LIMIT 1`).

## GenAI Evaluation Metrics

- API tests generated: **50** · Valid/applicable: **50** · Executed: **50** · Passed post-fix: **50 / 50**
- Exceptions analyzed: **5** (all confirmed root causes from real logs)
- Code review findings: **11** (`0` Critical, `2` High, `5` Medium, `4` Low) · Implemented: **5** · Deferred: **6**
- SQL queries: **24** generated · **24/24** syntax valid · **22/24 (`91.7%`)** first-try semantic accuracy
- Rejected AI suggestions: **2** (`PATCH /students/{id}/marks`, `score` column assumption on `marksdb.marks`)

## Backend Mini-Project Readiness

**~88% functionally complete** — core microservices, Eureka, Gateway, OpenFeign, Resilience4J, Kafka, MySQL, and JUnit/Mockito tests are ready. **One functional feature remains for Day-14:** integrating **OpenAPI/Swagger** (`springdoc-openapi-starter-webmvc-ui:3.2.1` from Day-06) into the microservices. See [`BACKEND_READINESS_CHECKLIST.md`](genai/06-backend-readiness/BACKEND_READINESS_CHECKLIST.md).

## Screenshot Index

- **GUI screenshots captured:** **0 / 45** *(blocked — no Windows Desktop GUI automation / screenshot capture tool available in this session; none fabricated).*
- Directories ready under `screenshots/`: `genai-test-generation/`, `exception-debugging/`, `sql-queries/`, `code-review/`, `student-service/`, `course-service/`, `marks-service/`, `gateway/`, `eureka/`, `resilience4j/`, `kafka/`, `collection-runner/`.

## Remaining Blockers & Limitations

- **Postman workspace sync:** Blocked — no Postman MCP plugin is connected in this session (only `StitchMCP` is configured). Import [`postman/Day-13-GenAI-Evaluation.postman_collection.json`](postman/Day-13-GenAI-Evaluation.postman_collection.json) manually into Postman Desktop.
- **GUI screenshots:** Blocked — capture manually in Postman Desktop / MySQL Workbench / browser.
- **Port `8080` host conflict:** Pre-existing unrelated `java.exe` PID `8156` occupied `8080` (left untouched; runtime override `18080` used).
- **Deferred architecture items:** `UNIQUE(email)` constraint, transactional outbox, Kafka DLT, OpenAPI consolidation (Day-14), and Gateway `ConnectException -> 503` handler.
