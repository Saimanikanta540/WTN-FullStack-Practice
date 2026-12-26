# Day 10 - Spring Cloud API Gateway

[Architecture](#microservices-architecture-diagram) · [Route configuration](#gateway-route-configuration) · [Comparison](#direct-vs-gateway-comparison) · [Startup guide](#application-startup-instructions) · [Verified results](#verified-test-results) · [Screenshot index](#screenshot-index)

## Objective

Add a reactive **Spring Cloud API Gateway** (`api-gateway` on port `8080`) in front of the Day 09 Eureka-registered microservices (`student-service`, `course-service`, and `marks-service`). All client traffic enters through `/api/**`, where the Gateway removes the `/api` prefix using `StripPrefix=1` and routes requests dynamically via Eureka (`lb://`) and Spring Cloud LoadBalancer.

No JWT authentication, Resilience4J circuit breakers/fallbacks, Kafka, Docker, or Kubernetes are introduced in this exercise.

## Wipro Exercise Requirements

1. **Exercise 1:** Create an API Gateway application (`api-gateway` using `spring-cloud-starter-gateway-server-webflux`, Eureka Client, and LoadBalancer — no Spring MVC or JPA/DB).
2. **Exercise 2:** Configure Eureka-based routing for `/api/students/**`, `/api/courses/**`, and `/api/marks/**` with `StripPrefix=1` and `lb://` destinations.
3. **Exercise 3:** Route all microservice CRUD and OpenFeign aggregation requests through the Gateway.
4. **Exercise 4:** Verify service discovery-based routing and load balancing across registered instances (`STUDENT-SERVICE` on `8081` & `8084`).
5. **Exercise 5:** Compare direct service access with Gateway access using read-only requests and document the architectural differences.

## Technologies Used

- Java 21
- Spring Boot `4.2.1`
- Spring Cloud `2026.0.0` (*Paddington*)
- Spring Cloud Gateway Server WebFlux (Netty, non-blocking)
- Netflix Eureka Server & Client
- Spring Cloud LoadBalancer
- Spring Cloud OpenFeign
- Spring Data JPA (microservices only) & MySQL 8.0 (`localhost:3306`)
- H2 Database (test scope), JUnit 5, `MockMvc`, `@MockitoBean`, Maven Wrapper & Newman

## Microservices Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Postman / Browser / Newman)"] --> GW["api-gateway (WebFlux)<br/>Port 8080<br/>StripPrefix=1 + lb://"]

    subgraph Registry["Service Discovery"]
        Eureka["discovery-server (Eureka)<br/>Port 8761"]
    end

    GW -- "/api/students/** → /students/**" --> S1["student-service<br/>Port 8081"]
    GW -. "Round-Robin LB" .-> S2["student-service (demo #2)<br/>Port 8084"]
    GW -- "/api/courses/** → /courses/**" --> C["course-service<br/>Port 8082"]
    GW -- "/api/marks/** → /marks/**" --> M["marks-service<br/>Port 8083<br/>(OpenFeign + LB)"]

    M -- "OpenFeign: student-service" --> S1
    M -- "OpenFeign: course-service" --> C

    GW -. "Fetch Registry / Register" .- Eureka
    S1 -. "Register" .- Eureka
    S2 -. "Register" .- Eureka
    C -. "Register" .- Eureka
    M -. "Register" .- Eureka

    S1 --> SDB[("MySQL: studentdb")]
    S2 --> SDB
    C --> CDB[("MySQL: coursedb")]
    M --> MDB[("MySQL: marksdb")]
```

## API Gateway Explanation & Route Configuration

In Spring Cloud `2026.0.0` (Paddington), the reactive Gateway starter is `spring-cloud-starter-gateway-server-webflux`, and YAML routes live under `spring.cloud.gateway.server.webflux.routes` ([`api-gateway/src/main/resources/application.yml`](api-gateway/src/main/resources/application.yml)):

| Route ID | Predicate (`Path`) | Filter | Destination URI | Example Forwarding |
|---|---|---|---|---|
| `student-service` | `/api/students,/api/students/**` | `StripPrefix=1` | `lb://student-service` | `/api/students/1` → `/students/1` |
| `course-service` | `/api/courses,/api/courses/**` | `StripPrefix=1` | `lb://course-service` | `/api/courses/1` → `/courses/1` |
| `marks-service` | `/api/marks,/api/marks/**` | `StripPrefix=1` | `lb://marks-service` | `/api/marks/1/details` → `/marks/1/details` |

- **Path Predicate:** Matches incoming request paths (`/api/students` and any nested sub-path `/api/students/**`).
- **`StripPrefix=1` Filter:** Strips the first path segment (`/api`) before forwarding, preserving HTTP method, headers, query parameters, path variables, and body.
- **`lb://` Scheme (Eureka + Spring Cloud LoadBalancer):** Resolves logical service names from Eureka instead of hardcoding `localhost:8081/8082/8083`, enabling round-robin load balancing across healthy instances (e.g., `student-service:8081` and `student-service:8084`) with zero route config changes.

## Port and Database Configuration

| Application | Port | Base URL | Eureka App Name | MySQL Database |
|---|---:|---|---|---|
| `discovery-server` | `8761` | `http://localhost:8761` | *(server only)* | *(none)* |
| `api-gateway` | `8080` | `http://localhost:8080` | `API-GATEWAY` | *(none)* |
| `student-service` | `8081` (+ demo `8084`) | `http://localhost:8081` | `STUDENT-SERVICE` | `studentdb` |
| `course-service` | `8082` | `http://localhost:8082` | `COURSE-SERVICE` | `coursedb` |
| `marks-service` | `8083` | `http://localhost:8083` | `MARKS-SERVICE` | `marksdb` |

No new databases were created. Credentials come solely from `DB_USERNAME` (`root`) and `DB_PASSWORD` environment variables.

## Application Startup Instructions

Start in this exact order (separate PowerShell terminals):

```powershell
# 1. Discovery Server (8761)
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\discovery-server
.\mvnw.cmd spring-boot:run

# 2. Student Service (8081)
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\student-service
.\mvnw.cmd spring-boot:run

# 3. Course Service (8082)
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\course-service
.\mvnw.cmd spring-boot:run

# 4. Marks Service (8083)
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\marks-service
.\mvnw.cmd spring-boot:run

# 5. API Gateway (8080)
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\api-gateway
.\mvnw.cmd spring-boot:run
```

*(Optional LoadBalancer demo — 2nd Student Service on `8084`:)*
```powershell
cd D:\WTN-FullStack-Practice\Day-10-API-Gateway\student-service
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--server.port=8084"
```

## Gateway API Endpoints

| Service | Gateway Endpoints (`http://localhost:8080`) |
|---|---|
| Student | `GET /api/students`, `GET /api/students/{id}`, `POST /api/students`, `PUT /api/students/{id}`, `DELETE /api/students/{id}` |
| Course | `GET /api/courses`, `GET /api/courses/{id}`, `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}` |
| Marks | `GET /api/marks`, `GET /api/marks/{id}`, `POST /api/marks`, `PUT /api/marks/{id}`, `DELETE /api/marks/{id}`, `GET /api/marks/student/{studentId}`, `GET /api/marks/course/{courseId}`, `GET /api/marks/{id}/details` |

## Direct vs. Gateway Comparison

| Resource | Direct Access | Gateway Access | Verified Result |
|---|---|---|---|
| Student | `GET localhost:8081/students/{id}` | `GET localhost:8080/api/students/{id}` | Equivalent JSON & `200 OK` |
| Course | `GET localhost:8082/courses/{id}` | `GET localhost:8080/api/courses/{id}` | Equivalent JSON & `200 OK` |
| Marks | `GET localhost:8083/marks/{id}` | `GET localhost:8080/api/marks/{id}` | Equivalent JSON & `200 OK` |
| Marks details | `GET localhost:8083/marks/{id}/details` | `GET localhost:8080/api/marks/{id}/details` | Equivalent JSON & `200 OK` |

**Benefits of Gateway access:** single centralized entry point for clients, dynamic Eureka-based routing, built-in client-side load balancing, and decoupled client configuration.

> **Important security note:** Direct service ports (`8081–8083`) are **not** blocked or secured merely because an API Gateway exists. Network policies / authentication belong in later security exercises.

## Postman Collection Import Instructions

Exported Collection v2.1 file: [`postman/Day-10-API-Gateway.postman_collection.json`](postman/Day-10-API-Gateway.postman_collection.json) (**WTN Day 10 | API Gateway**).

- **Folders (8):** `Eureka Registry` (5), `Student Service via Gateway` (4), `Course Service via Gateway` (4), `Marks Service via Gateway` (6), `OpenFeign via Gateway` (1), `Direct vs Gateway Comparison` (8), `Service Discovery and LoadBalancer` (2), `Negative Test Cases` (9)
- **Variables:** `gatewayBaseUrl` (`http://localhost:8080`), `eurekaBaseUrl` (`http://localhost:8761`), `studentBaseUrl` (`8081`), `courseBaseUrl` (`8082`), `marksBaseUrl` (`8083`), `studentId`, `courseId`, `marksId`, `runTag`
- **Credentials / tokens:** None included

1. Start all five applications in order and wait for Eureka to show all 4 clients `UP`.
2. In Postman Desktop, import [`postman/Day-10-API-Gateway.postman_collection.json`](postman/Day-10-API-Gateway.postman_collection.json).
3. Select **No Environment** and run all 8 folders / 39 requests **in order** (`Iterations = 1`).

## Verified Test Results

Executed on **25 December 2026**.

> **Port disclosure:** During live verification in this session, a pre-existing unrelated `java` process (PID `8156`) was already listening on port `8080`. It was left untouched. `api-gateway` ran live with `--server.port=18080` and Newman ran with `--env-var gatewayBaseUrl=http://localhost:18080`. Both `api-gateway/src/main/resources/application.yml` and the exported Postman collection remain cleanly configured to **`http://localhost:8080`**.

### 1. Maven Tests (Isolated / Mocked Feign)

| Application | Tests | Failures | Errors | Skipped | Report |
|---|---:|---:|---:|---:|---|
| `discovery-server` | 1 | 0 | 0 | 0 | [report](postman/results/surefire/discovery-server.txt) |
| `api-gateway` *(route defs + `404` unknown)* | 3 | 0 | 0 | 0 | [report](postman/results/surefire/api-gateway.txt) |
| `student-service` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/student-service.txt) |
| `course-service` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/course-service.txt) |
| `marks-service` *(mocked Feign)* | 4 | 0 | 0 | 0 | [report](postman/results/surefire/marks-service.txt) |
| **Total** | **14** | **0** | **0** | **0** | **ALL PASS** |

### 2. Live Eureka & Newman Verification

- **Eureka registration:** `API-GATEWAY`, `STUDENT-SERVICE`, `COURSE-SERVICE`, and `MARKS-SERVICE` all registered and `UP` ([`eureka-registry.json`](postman/results/eureka-registry.json)).
- **Newman run:** **39 requests** (33 positive, 6 negative) — **0 failed**, **61 assertions passed, 0 failed**, duration `11.2s` (avg `199ms`).
- **Direct vs Gateway equivalence:** All 4 read-only comparisons passed deep JSON equality checks.
- **Reports:** [`newman.xml`](postman/results/newman.xml) · [`newman.txt`](postman/results/newman.txt) · [`summary.json`](postman/results/summary.json) *(response bodies stripped for privacy)*.

### 3. Live Gateway LoadBalancer Verification (`8081` + `8084`)

With a second `student-service` instance on `8084` (no Gateway route changes!), 8 calls to `GET /api/students/22` distributed evenly ([`loadbalancer-gateway-evidence.txt`](postman/results/loadbalancer-gateway-evidence.txt)):

```text
Call 1 -> HTTP 200 | X-Service-Instance=student-service:8084
Call 2 -> HTTP 200 | X-Service-Instance=student-service:8081
Call 3 -> HTTP 200 | X-Service-Instance=student-service:8084
Call 4 -> HTTP 200 | X-Service-Instance=student-service:8081
Call 5 -> HTTP 200 | X-Service-Instance=student-service:8084
Call 6 -> HTTP 200 | X-Service-Instance=student-service:8081
Call 7 -> HTTP 200 | X-Service-Instance=student-service:8084
Call 8 -> HTTP 200 | X-Service-Instance=student-service:8081
Distribution: student-service:8084=4, student-service:8081=4
```

### 4. Downstream Outage Investigation (`GET /api/courses` → HTTP 500)

Saved in [`postman/results/outage-test.txt`](postman/results/outage-test.txt), [`gateway-startup.log`](postman/results/gateway-startup.log), [`eureka-startup.log`](postman/results/eureka-startup.log), and [`course-restart.log`](postman/results/course-restart.log):

| Timestamp | Observed Event | Log Source |
|---|---|---|
| `~22:12:14` | `course-service` (`8082`) force-stopped (no graceful Eureka deregister) | Outage test |
| `22:12:34.548` | `GET /api/courses` → **`HTTP 500`** (`Connection refused: /172.30.208.1:8082`) | `gateway-startup.log` |
| `22:12:34.x` | `GET /api/marks/5/details` → **`HTTP 503`** (mapped cleanly by `marks-service` `GlobalExceptionHandler`) | `outage-test.txt` |
| `22:12:40.809` | `course-service` restart initiated (JVM booting) | `course-restart.log` |
| `22:12:42.654` | Eureka evicted the expired `COURSE-SERVICE` lease *(8 s after the `22:12:34` request)* | `eureka-startup.log` |
| `22:12:48.754` | `GET /api/courses` → **`HTTP 500`** (`Connection refused`) — `course-service` was still initializing HikariCP while Gateway held a stale cached instance | `gateway-startup.log`, `course-restart.log` |
| `22:12:53.421` | `DELETE /api/courses/5` → **`HTTP 500`** (`Connection refused`) — `course-service` was still initializing JPA and had not opened port `8082` | `gateway-startup.log`, `course-restart.log` |

**Root Cause:** All three factors combined — **(1) stale Eureka lease** (not evicted until `22:12:42.654`), **(2) client-side registry / LoadBalancer cache** still pointing Gateway at `172.30.208.1:8082`, and **(3) Reactor Netty `AnnotatedConnectException: Connection refused`**, which Spring Cloud Gateway's default `AbstractErrorWebExceptionHandler` surfaces as **`HTTP 500 Internal Server Error`** when no Resilience4J circuit breaker or fallback is configured (deferred to Day 11).

**Expected behavior difference:** `marks-service` returned **`HTTP 503`** immediately because its `GlobalExceptionHandler` explicitly converts `FeignException` connection failures into `RemoteServiceUnavailableException` (`503`). After Eureka eviction + cache refresh with zero healthy instances, Gateway returns `503`.

The single temporary test course (`GLB-70A4B540`, ID `5`) created during the outage check was removed cleanly afterward; **`studentdb.students` remains at 12 rows untouched**, `coursedb.courses` = `0`, `marksdb.marks` = `0` ([`db-verification.txt`](postman/results/db-verification.txt)).

## Postman Workspace & Screenshot Status

- **Postman workspace sync:** **Blocked** — no Postman MCP plugin is connected in this session (only `StitchMCP` is available under the local MCP configuration). Import [`postman/Day-10-API-Gateway.postman_collection.json`](postman/Day-10-API-Gateway.postman_collection.json) directly into Postman Desktop as **WTN Day 10 | API Gateway**.
- **GUI screenshots (`0 / 39` captured):** **Blocked** — no Windows Desktop GUI automation / screenshot capture tool is available in this session (Postman Desktop is running locally as PIDs `3264`/`6980`/`6992`, and no screenshots were fabricated). Directories are ready under:

- `screenshots/eureka/`
- `screenshots/gateway/`
- `screenshots/student-service/`
- `screenshots/course-service/`
- `screenshots/marks-service/`
- `screenshots/comparison/`
- `screenshots/collection-runner/`

## Current Limitations

- **No circuit breakers or fallback responses:** Outages return `503` (from `marks-service`) or `500` (from stale Gateway cache during brief eviction windows). Resilience4J is covered in Day 11.
- **No authentication / authorization:** Gateway routes are open (no JWT/OAuth2).
- **Direct service ports still reachable:** Services are not yet network-isolated behind the Gateway.
- **Port `8080` host conflict:** Pre-existing PID `8156` occupied `8080` during automated verification on this machine.
