# Day 11 - Circuit Breaker using Resilience4J

[Compatibility](#dependency-compatibility) · [Architecture](#microservices-architecture-diagram) · [State diagram](#circuit-breaker-state-diagram) · [Configuration](#resilience4j-configuration) · [Monitoring](#actuator-monitoring-endpoints) · [Lifecycle walkthrough](#step-by-step-failure--recovery-walkthrough) · [Verified results](#verified-test-results) · [Screenshot index](#screenshot-index)

## Objective

Integrate **Resilience4J Circuit Breaker** and **Spring Boot Actuator** into `student-service` to protect remote OpenFeign calls to `course-service` (`GET /students/{studentId}/course/{courseId}`, exposed through the API Gateway as `GET /api/students/{studentId}/course/{courseId}`), demonstrating degraded fallback responses, failure thresholds, rejected calls, automatic `OPEN → HALF_OPEN` transitions, failed recovery, and full recovery back to `CLOSED`.

No Kafka, JWT, Docker, or Kubernetes are introduced in this exercise.

## Wipro Exercise Requirements

1. **Exercise 1:** Integrate Resilience4J into `student-service` (with OpenFeign, LoadBalancer, Actuator, and AOP proxy support).
2. **Exercise 2:** Configure circuit breaker `courseService` (failure threshold, sliding window, wait duration, fallback method).
3. **Exercise 3:** Simulate `course-service` failure while keeping `student-service` operational.
4. **Exercise 4:** Verify the controlled fallback response (`HTTP 200` partial-success with `course: null`, `fallback: true`, `courseServiceAvailable: false`).
5. **Exercise 5:** Observe all circuit breaker states (`CLOSED`, `OPEN`, `HALF_OPEN`), failed recovery (`HALF_OPEN → OPEN`), and successful recovery (`HALF_OPEN → CLOSED`).

## Technologies Used

- Java 21
- Spring Boot `4.2.1`
- Spring Cloud `2026.0.0` (*Paddington*)
- Resilience4J `2.4.0` (`resilience4j-spring-boot4`)
- Spring Boot Actuator & AspectJ AOP (`spring-boot-starter-actuator`, `spring-boot-starter-aspectj`)
- Netflix Eureka Server & Client, Spring Cloud OpenFeign, Spring Cloud LoadBalancer, Spring Cloud Gateway Server WebFlux
- Spring Data JPA (Hibernate) & MySQL 8.0 (`localhost:3306`)
- H2 (test scope), JUnit 5, Mockito (`@MockitoBean`), `MockMvc`, Maven Wrapper & Newman

## Dependency Compatibility

| Component | Version | Notes |
|---|---|---|
| **Spring Boot** | `4.2.1` | Retained unchanged from Day 10 |
| **Spring Cloud Release Train** | `2026.0.0` (*Paddington*) | Officially compatible with Spring Boot `4.2.x` |
| **Resilience4J Starter** | `io.github.resilience4j:resilience4j-spring-boot4:2.4.0` | Native Spring Boot 4 integration (`@CircuitBreaker` + Actuator endpoints) |
| **AOP Starter** | `spring-boot-starter-aspectj` | Enables Spring AOP proxy interception for `@CircuitBreaker` |
| **No overlapping wrapper** | — | Intentionally did **not** add `spring-cloud-starter-circuitbreaker-resilience4j` or `resilience4j-retry` so there is no double wrapping or misleading metrics |

## Microservices Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Postman / Browser / Newman)"] --> GW["api-gateway (WebFlux)<br/>Port 8080"]
    Eureka["discovery-server (Eureka)<br/>Port 8761"]

    GW -- "/api/students/**" --> S["student-service (8081)<br/>CourseServiceGateway<br/>@CircuitBreaker(courseService)<br/>+ Actuator"]
    GW -- "/api/courses/**" --> C["course-service (8082)"]
    GW -- "/api/marks/**" --> M["marks-service (8083)"]

    S -- "OpenFeign (lb://course-service)" --> C
    M -- "OpenFeign" --> S
    M -- "OpenFeign" --> C

    S -. "Register" .- Eureka
    C -. "Register" .- Eureka
    M -. "Register" .- Eureka
    GW -. "Fetch / Register" .- Eureka

    S --> SDB[("MySQL: studentdb")]
    C --> CDB[("MySQL: coursedb")]
    M --> MDB[("MySQL: marksdb")]
```

## Circuit Breaker State Diagram

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN : failureRate >= 50% (after min 5 calls)
    OPEN --> HALF_OPEN : waitDurationInOpenState (15s, auto)
    HALF_OPEN --> OPEN : trial call(s) fail (failed recovery)
    HALF_OPEN --> CLOSED : 2 permitted trial calls succeed
```

## Resilience4J Configuration

Configured in [`student-service/src/main/resources/application.properties`](student-service/src/main/resources/application.properties) for instance `courseService`:

| Property | Value | Purpose |
|---|---|---|
| `sliding-window-type` | `COUNT_BASED` | Tracks the last N completed calls |
| `sliding-window-size` | `5` | Window size of 5 calls |
| `minimum-number-of-calls` | `5` | Evaluates failure rate only after 5 calls |
| `failure-rate-threshold` | `50` | Opens circuit when ≥ 50% of calls fail |
| `wait-duration-in-open-state` | `15s` | Waits 15 s before permitting trial calls |
| `permitted-number-of-calls-in-half-open-state` | `2` | Allows 2 trial calls in `HALF_OPEN` |
| `automatic-transition-from-open-to-half-open-enabled` | `true` | Automatically transitions to `HALF_OPEN` after 15 s |
| `event-consumer-buffer-size` | `20` | Stores last 20 events for `/actuator/circuitbreakerevents` |
| `ignore-exceptions[0]` | `CourseNotFoundException` | HTTP `404` business errors do **not** trip the circuit |
| Feign connect / read timeouts | `2000ms` / `3000ms` | Bounds downstream wait times without retries |

### Fallback Method & Self-Invocation Prevention

- [`CourseServiceGateway.java`](student-service/src/main/java/com/wtn/studentservice/service/CourseServiceGateway.java) is a **separate `@Service` bean** invoked externally by `StudentService` so Spring AOP always proxies `@CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")`.
- Three overloaded fallback signatures ensure exact behavior:
  - `CourseNotFoundException` → **rethrows** (`HTTP 404`, not counted as failure)
  - `CallNotPermittedException` (when `OPEN`) → returns degraded `HTTP 200` fallback immediately without contacting `course-service`
  - `FeignException` (connectivity/timeout/5xx) → counts as failure and returns degraded `HTTP 200` fallback
- Unrelated bugs/exceptions are **not** silently swallowed into fallback.

## Actuator Monitoring Endpoints

Exposed on `student-service` (`http://localhost:8081`, intentionally **not** exposed through the public API Gateway):

- `GET http://localhost:8081/actuator/health` (includes `circuitBreakers`)
- `GET http://localhost:8081/actuator/circuitbreakers`
- `GET http://localhost:8081/actuator/circuitbreakerevents`
- `GET http://localhost:8081/actuator/metrics/resilience4j.circuitbreaker.state`

State transitions, rejected calls, and recorded errors are also logged with timestamps via [`CircuitBreakerEventLogger.java`](student-service/src/main/java/com/wtn/studentservice/config/CircuitBreakerEventLogger.java).

## Port and Database Configuration

| Application | Port | Database | Eureka Name |
|---|---:|---|---|
| `discovery-server` | `8761` | *(none)* | *(server only)* |
| `api-gateway` | `8080` *(live test: `18080`)* | *(none)* | `API-GATEWAY` |
| `student-service` | `8081` | `studentdb` (reused) | `STUDENT-SERVICE` |
| `course-service` | `8082` | `coursedb` (reused) | `COURSE-SERVICE` |
| `marks-service` | `8083` | `marksdb` (reused) | `MARKS-SERVICE` |

No new databases or tables were created. Credentials come solely from `DB_USERNAME` (`root`) and `DB_PASSWORD` environment variables.

## Application Startup Instructions

Start in this exact order (separate PowerShell terminals):

```powershell
# 1. Discovery Server (8761)
cd D:\WTN-FullStack-Practice\Day-11-Resilience4J\discovery-server
.\mvnw.cmd spring-boot:run

# 2. Student Service (8081)
cd D:\WTN-FullStack-Practice\Day-11-Resilience4J\student-service
.\mvnw.cmd spring-boot:run

# 3. Course Service (8082)
cd D:\WTN-FullStack-Practice\Day-11-Resilience4J\course-service
.\mvnw.cmd spring-boot:run

# 4. Marks Service (8083)
cd D:\WTN-FullStack-Practice\Day-11-Resilience4J\marks-service
.\mvnw.cmd spring-boot:run

# 5. API Gateway (8080)
cd D:\WTN-FullStack-Practice\Day-11-Resilience4J\api-gateway
.\mvnw.cmd spring-boot:run
```

## API Endpoint & Response Examples

New endpoint (does **not** imply student enrollment — fetches student info plus requested course details):
- Direct: `GET http://localhost:8081/students/{studentId}/course/{courseId}`
- Through Gateway: `GET http://localhost:8080/api/students/{studentId}/course/{courseId}`

**Normal response (`HTTP 200`, `CLOSED`):**
```json
{
  "studentId": 23,
  "studentName": "Day11 Student",
  "department": "CSE",
  "email": "day11-xxxxxxxx@example.test",
  "course": {
    "courseId": 6,
    "courseName": "Day11 Resilience4J xxxxxxxx",
    "courseCode": "D11-XXXXXXXX",
    "description": "Circuit breaker demo"
  },
  "courseServiceAvailable": true,
  "fallback": false,
  "message": "Course details retrieved successfully"
}
```

**Fallback response (`HTTP 200` partial-success, `course-service` unavailable or circuit `OPEN`):**
```json
{
  "studentId": 24,
  "studentName": "CB Demo",
  "department": "CSE",
  "email": "cb-xxxxxxxx@example.test",
  "course": null,
  "courseServiceAvailable": false,
  "fallback": true,
  "message": "Course Service is temporarily unavailable. Please try again later."
}
```

## Step-by-Step Failure & Recovery Walkthrough

1. **CLOSED:** With all 5 apps `UP`, call `GET /students/{studentId}/course/{courseId}` → `courseServiceAvailable: true`, `fallback: false`, `/actuator/circuitbreakers` = `CLOSED`.
2. **OPEN & Fallback:** Stop **only** `course-service` (`8082`). Send 5 calls (until `minimumNumberOfCalls=5` and `failureRate >= 50%`) → circuit trips `CLOSED → OPEN`; subsequent calls are rejected immediately (`notPermittedCalls` increments) and return fallback `HTTP 200`.
3. **HALF_OPEN:** Wait 16 seconds (`wait-duration-in-open-state=15s`) → `/actuator/circuitbreakers` transitions automatically `OPEN → HALF_OPEN`.
4. **Failed Recovery:** While `course-service` is still stopped, send 2 trial calls → both return fallback and circuit transitions `HALF_OPEN → OPEN`.
5. **Successful Recovery:** Restart `course-service`, wait until `UP` in Eureka and port `8082` responds `200`, wait until `HALF_OPEN`, then send 2 trial calls → both return normal course data and circuit recovers `HALF_OPEN → CLOSED`.

## Day 10 vs. Day 11 Comparison

| Aspect | Day 10 (API Gateway) | Day 11 (Resilience4J) |
|---|---|---|
| Student → Course call | Not present | Protected OpenFeign `CourseClient` (`GET /students/{studentId}/course/{courseId}`) |
| Outage handling | Downstream failures surface directly as `500`/`503` | `student-service` returns controlled degraded fallback (`200`, `course: null`) and opens circuit |
| Fail-fast protection | None | `OPEN` state rejects calls immediately without hitting `course-service` |
| Monitoring | Eureka only | Spring Boot Actuator (`/actuator/health`, `circuitbreakers`, `circuitbreakerevents`, `metrics`) |

> **Scope note:** Only `student-service` implements a Resilience4J circuit breaker (per Wipro Day 11). Direct Gateway calls to an unavailable `course-service` (`GET /api/courses`) are **not** automatically protected by the `student-service` circuit breaker.

## Postman Collection Import Instructions

Exported Collection v2.1 file: [`postman/Day-11-Resilience4J.postman_collection.json`](postman/Day-11-Resilience4J.postman_collection.json) (**WTN Day 11 | Resilience4J Circuit Breaker** — 11 folders, 39 requests).

- **Normal healthy-stack folders (8 folders, 27 requests):** `Eureka Registry`, `Student Service`, `Course Service`, `Marks Service`, `Gateway Regression Tests`, `Circuit Breaker — CLOSED`, `Actuator Monitoring`, `Negative Test Cases`.
- **Controlled outage/recovery folders (3 folders, 12 requests):** `Circuit Breaker — OPEN and Fallback`, `Circuit Breaker — HALF_OPEN`, `Circuit Breaker — Recovery`. Do **not** run these while `course-service` is expected to be healthy.
- Default `gatewayBaseUrl` = `http://localhost:8080` (no credentials/tokens).

## Verified Test Results

Executed on **26 December 2026** against live MySQL 8.0 (`localhost:3306`).

> **Port disclosure:** Pre-existing unrelated `java` PID `8156` occupied port `8080` and was left untouched. `api-gateway` ran live with `--server.port=18080` and Newman ran with `--env-var gatewayBaseUrl=http://localhost:18080`. Both `api-gateway/src/main/resources/application.yml` and the exported collection retain `http://localhost:8080`.

### 1. Maven Tests (Isolated / Mocked `CourseClient` + Real Resilience4J State Machine)

| Application | Tests | Failures | Errors | Skipped | Report |
|---|---:|---:|---:|---:|---|
| `discovery-server` | 1 | 0 | 0 | 0 | [report](postman/results/surefire/discovery-server.txt) |
| `api-gateway` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/api-gateway.txt) |
| `student-service` (`StudentServiceApplicationTests` + `CourseCircuitBreakerTest`) | 6 | 0 | 0 | 0 | [report](postman/results/surefire/student-service.txt) · [CB](postman/results/surefire/CourseCircuitBreakerTest.txt) |
| `course-service` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/course-service.txt) |
| `marks-service` | 4 | 0 | 0 | 0 | [report](postman/results/surefire/marks-service.txt) |
| **Total** | **17** | **0** | **0** | **0** | **ALL PASS** |

### 2. Live Healthy-Stack Newman Run

- **Requests:** **27 executed, 0 failed** (folders 1–6, 10, 11)
- **Assertions:** **40 passed, 0 failed** (`12.3s`, avg `354ms`)
- **Reports:** [`newman.xml`](postman/results/newman.xml) · [`newman.txt`](postman/results/newman.txt) · [`summary.json`](postman/results/summary.json) *(response bodies stripped for privacy)*

### 3. Live 5-Phase Circuit Breaker State Transitions (`student-8081.log` + `circuit-breaker-lifecycle.txt`)

| Timestamp (`+05:30`) | Transition / Event | Evidence |
|---|---|---|
| Phase A | `CLOSED` (`buffered=3, failed=0, notPermitted=0`) | Normal student + course returned |
| `17:41:14.843` | **`CLOSED → OPEN`** (`failureRate=60.0%`, 3/5 failures) | Fallback `HTTP 200`, `fallback: true` |
| `17:41:14.876 – 17:41:15.093` | **4 rejected calls** (`call NOT PERMITTED`) | Blocked without calling `course-service` |
| `17:41:29.845` | **`OPEN → HALF_OPEN`** *(exact 15.002 s wait)* | Automatic transition |
| `17:41:35.289` | **`HALF_OPEN → OPEN`** *(2 failed trial calls)* | **Failed recovery verified** |
| `17:41:50.291` | **`OPEN → HALF_OPEN`** *(exact 15.002 s wait)* | Automatic transition |
| `17:42:14.125` | **`HALF_OPEN → CLOSED`** *(2 successful trial calls after restart)* | **Full recovery verified** |

Preserved snapshots: [`circuit-breaker-lifecycle.txt`](postman/results/circuit-breaker-lifecycle.txt) · [`actuator-events.json`](postman/results/actuator-events.json) · [`actuator-health.json`](postman/results/actuator-health.json) · [`actuator-metrics-state.json`](postman/results/actuator-metrics-state.json) · [`eureka-registry.json`](postman/results/eureka-registry.json).

### 4. Database Preservation

Saved in [`postman/results/db-verification.txt`](postman/results/db-verification.txt): `studentdb.students` = **12 rows preserved**, `coursedb.courses` = `0`, `marksdb.marks` = `0`.

## Screenshot Index & Blockers

- **Postman workspace sync:** **Blocked** — no Postman MCP plugin is connected in this session (only `StitchMCP` is configured locally).
- **GUI screenshots (`0 / 39` captured):** **Blocked** — no Windows Desktop GUI automation / screenshot capture tool is available in this session (nothing fabricated). All 9 subfolders are ready under `screenshots/`: `eureka/`, `student-service/`, `course-service/`, `marks-service/`, `gateway/`, `circuit-breaker/`, `fallback/`, `actuator/`, `collection-runner/`.

## Current Limitations

- Gateway-direct routes to `course-service` (`/api/courses/**`) and `marks-service` Feign calls are not wrapped in Resilience4J circuit breakers (only `student-service` protects `course-service` calls per Day 11 scope).
- No event-driven messaging (Kafka belongs to Day 12) and no authentication/JWT.
- Pre-existing host PID `8156` occupied port `8080` during automated verification.
