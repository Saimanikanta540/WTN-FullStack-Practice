# Day 09 - Netflix OSS, Eureka, OpenFeign and Spring Cloud LoadBalancer

[Compatibility](#spring-boot-and-spring-cloud-compatibility) · [Architecture](#architecture-diagram) · [Workflow](#service-communication-workflow) · [Ports & databases](#port-and-database-configuration) · [Startup guide](#application-startup-instructions) · [Verified results](#verified-test-results) · [Screenshot index](#screenshot-index)

## Objective

Extend the Day 08 independent microservices with **Netflix Eureka** service discovery (`discovery-server` on port `8761`), register all three microservices with Eureka, and implement service-to-service communication in `marks-service` using **Spring Cloud OpenFeign** and **Spring Cloud LoadBalancer** (with no hardcoded URLs and no cross-database foreign keys).

No API Gateway, Resilience4J circuit breakers/fallbacks, Kafka, Docker, or Kubernetes are introduced in this exercise.

## Wipro Exercise Requirements

1. **Exercise 1:** Create a Eureka Discovery Server (`discovery-server` on port `8761`).
2. **Exercise 2:** Register `student-service` (`8081`) with Eureka.
3. **Exercise 3:** Register `course-service` (`8082`) with Eureka.
4. **Exercise 4:** Register `marks-service` (`8083`) with Eureka.
5. **Exercise 5:** Verify all three registered services through the Eureka dashboard and registry API (`UP` status).
6. **Exercise 6:** Implement service-to-service communication in `marks-service` using OpenFeign and Spring Cloud LoadBalancer (`GET /marks/{id}/details` + remote validation of `studentId` and `courseId`).

## Technologies Used

- Java 21
- Spring Boot `4.2.1`
- Spring Cloud `2026.0.0` (Paddington)
- Netflix Eureka Server & Client
- Spring Cloud OpenFeign
- Spring Cloud LoadBalancer
- Spring Web MVC & Spring Data JPA (Hibernate)
- Jakarta Bean Validation
- MySQL 8.0 (`localhost:3306`) & H2 (test scope)
- JUnit 5, `MockMvc`, Mockito (`@MockitoBean`), Maven Wrapper & Newman

## Spring Boot and Spring Cloud Compatibility

| Component | Version | Notes |
|---|---|---|
| **Spring Boot** | `4.2.1` | Retained unchanged from Day 08 |
| **Spring Cloud Release Train** | `2026.0.0` (*Paddington*) | Officially compatible with Spring Boot `4.2.x` (`spring-cloud-dependencies` BOM imported in every `pom.xml`) |
| **Java** | `21` | Consistent with Days 01–08 |

## Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Postman / Browser / Newman)"]

    subgraph Registry["Service Discovery"]
        Eureka["discovery-server (Eureka)<br/>Port 8761"]
    end

    Client --> S1["student-service<br/>Port 8081"]
    Client -.-> S2["student-service (demo #2)<br/>Port 8084"]
    Client --> C["course-service<br/>Port 8082"]
    Client --> M["marks-service<br/>Port 8083<br/>(OpenFeign + LoadBalancer)"]

    S1 -- "Register / Heartbeat" --> Eureka
    S2 -- "Register / Heartbeat" --> Eureka
    C -- "Register / Heartbeat" --> Eureka
    M -- "Register / Fetch Registry" --> Eureka

    M -- "OpenFeign: student-service" --> S1
    M -. "Round-Robin LB" .-> S2
    M -- "OpenFeign: course-service" --> C

    S1 --> SDB[("MySQL: studentdb")]
    S2 --> SDB
    C --> CDB[("MySQL: coursedb")]
    M --> MDB[("MySQL: marksdb")]
```

## Key Concepts

- **Eureka Discovery Server (`@EnableEurekaServer`):** Central registry at `http://localhost:8761` tracking active instances (`register-with-eureka=false`, `fetch-registry=false`).
- **Service Registration & Discovery:** Each microservice includes `spring-cloud-starter-netflix-eureka-client` and registers under its `spring.application.name` (`STUDENT-SERVICE`, `COURSE-SERVICE`, `MARKS-SERVICE`) at `http://localhost:8761/eureka/`.
- **OpenFeign (`@EnableFeignClients`):** Declarative HTTP client interfaces in `marks-service` (`StudentClient`, `CourseClient`) annotated with `@FeignClient(name = "student-service")` and `@FeignClient(name = "course-service")`. No hardcoded URLs or imported entity classes from other services.
- **Spring Cloud LoadBalancer:** Resolves logical service names from the Eureka registry and distributes requests across healthy instances using round-robin load balancing (verified live across `student-service:8081` and `student-service:8084`).

## Service Communication Workflow

For `GET /marks/{id}/details`:
1. `marks-service` loads the marks record from `marksdb`.
2. Calls `StudentClient.getStudentById(studentId)` → resolved via Eureka + LoadBalancer to an active `STUDENT-SERVICE` instance (`8081` or `8084`).
3. Calls `CourseClient.getCourseById(courseId)` → resolved via Eureka + LoadBalancer to `COURSE-SERVICE` (`8082`).
4. Combines results into `MarksDetailsResponse` and forwards the `X-Student-Service-Instance` header for load-balancer visibility.

On `POST /marks` and `PUT /marks/{id}`, both `studentId` and `courseId` are validated remotely through Feign before saving to `marksdb`.

## Port and Database Configuration

| Application | Port | Base URL | Eureka App Name | MySQL Database |
|---|---:|---|---|---|
| `discovery-server` | `8761` | `http://localhost:8761` | *(server only)* | *(none)* |
| `student-service` | `8081` | `http://localhost:8081` | `STUDENT-SERVICE` | `studentdb` |
| `student-service` *(optional LB demo)* | `8084` | `http://localhost:8084` | `STUDENT-SERVICE` | `studentdb` |
| `course-service` | `8082` | `http://localhost:8082` | `COURSE-SERVICE` | `coursedb` |
| `marks-service` | `8083` | `http://localhost:8083` | `MARKS-SERVICE` | `marksdb` |

No new databases were created. Credentials come solely from `DB_USERNAME` (`root`) and `DB_PASSWORD` environment variables.

## Application Startup Instructions

Start applications in this exact order (in separate PowerShell terminals):

```powershell
# 1. Discovery Server (8761)
cd D:\WTN-FullStack-Practice\Day-09-Eureka-OpenFeign\discovery-server
.\mvnw.cmd spring-boot:run

# 2. Student Service (8081)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-09-Eureka-OpenFeign\student-service
.\mvnw.cmd spring-boot:run

# 3. Course Service (8082)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-09-Eureka-OpenFeign\course-service
.\mvnw.cmd spring-boot:run

# 4. Marks Service (8083)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-09-Eureka-OpenFeign\marks-service
.\mvnw.cmd spring-boot:run

# Optional: 2nd Student Service instance for LoadBalancer demo (8084)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-09-Eureka-OpenFeign\student-service
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--server.port=8084"
```

Eureka Dashboard: `http://localhost:8761` · Registry JSON API: `GET http://localhost:8761/eureka/apps` (`Accept: application/json`).

## API Endpoint Documentation

- **Eureka (`8761`):** `GET /eureka/apps`, `GET /eureka/apps/{APP_NAME}`
- **Student Service (`8081` / `8084`):** `GET /students`, `GET /students/{id}`, `POST /students`, `PUT /students/{id}`, `DELETE /students/{id}` *(adds `X-Service-Instance` header)*
- **Course Service (`8082`):** `GET /courses`, `GET /courses/{id}`, `POST /courses`, `PUT /courses/{id}`, `DELETE /courses/{id}`
- **Marks Service (`8083`):** `GET /marks`, `GET /marks/{id}`, **`GET /marks/{id}/details`**, `GET /marks/student/{studentId}`, `GET /marks/course/{courseId}`, `POST /marks`, `PUT /marks/{id}`, `DELETE /marks/{id}`

### Example Aggregated Response (`GET /marks/{id}/details`)

```json
{
  "marksId": 2,
  "student": {
    "studentId": 19,
    "studentName": "Day09 Student Updated",
    "department": "AI",
    "email": "day09-xxxxxxxx@example.test"
  },
  "course": {
    "courseId": 2,
    "courseName": "Day09 Cloud Discovery xxxxxxxx",
    "courseCode": "D9-XXXXXXXX",
    "description": "Updated description"
  },
  "marks": 93.0
}
```

Response header: `X-Student-Service-Instance: student-service:8081` (or `student-service:8084`).

## Postman Collection Import Instructions

Exported Collection v2.1 file: [`postman/Day-09-Eureka-OpenFeign.postman_collection.json`](postman/Day-09-Eureka-OpenFeign.postman_collection.json) (**WTN Day 09 | Eureka and OpenFeign**).

- **Folders (7):** `Eureka Discovery Server` (4), `Student Service` (4), `Course Service` (4), `Marks Service` (4), `OpenFeign Communication` (3), `LoadBalancer Verification` (2), `Negative Test Cases` (9)
- **Variables:** `eurekaBaseUrl` (`8761`), `studentBaseUrl` (`8081`), `courseBaseUrl` (`8082`), `marksBaseUrl` (`8083`), `studentId`, `courseId`, `marksId`, `runTag`
- **Credentials / tokens:** None included

1. Start all four applications in order and wait until Eureka reports all three microservices `UP`.
2. In Postman Desktop, import [`postman/Day-09-Eureka-OpenFeign.postman_collection.json`](postman/Day-09-Eureka-OpenFeign.postman_collection.json).
3. Select **No Environment** and run all 7 folders / 30 requests **in order** (`Iterations = 1`).
4. Note: Outage (`503`) verification is run separately from the normal collection run.

## Verified Test Results

Executed on **25 December 2026** against live MySQL 8.0 (`localhost:3306`):

### 1. Maven Tests (Isolated / Mocked Feign)

| Application | Tests | Failures | Errors | Skipped | Report |
|---|---:|---:|---:|---:|---|
| `discovery-server` | 1 | 0 | 0 | 0 | [report](postman/results/surefire/discovery-server.txt) |
| `student-service` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/student-service.txt) |
| `course-service` | 3 | 0 | 0 | 0 | [report](postman/results/surefire/course-service.txt) |
| `marks-service` *(mocked `StudentClient`/`CourseClient`)* | 4 | 0 | 0 | 0 | [report](postman/results/surefire/marks-service.txt) |
| **Total** | **11** | **0** | **0** | **0** | **ALL PASS** |

### 2. Live Eureka & Newman Verification

- **Eureka registration:** `STUDENT-SERVICE`, `COURSE-SERVICE`, and `MARKS-SERVICE` all registered and `UP` ([`eureka-registry.json`](postman/results/eureka-registry.json)).
- **Newman run:** **30 requests** (24 positive, 6 negative) — **0 failed**, **52 assertions passed, 0 failed**, duration `8s` (avg `179ms`).
- **Reports:** [`newman.xml`](postman/results/newman.xml) · [`newman.txt`](postman/results/newman.txt) · [`summary.json`](postman/results/summary.json) *(response bodies omitted for privacy)*.

### 3. Live Spring Cloud LoadBalancer Verification (`8081` + `8084`)

With a second `student-service` instance running on port `8084` (both `UP` in [`eureka-student-multi-instance.json`](postman/results/eureka-student-multi-instance.json)), 8 consecutive calls to `GET /marks/3/details` alternated cleanly 50/50 ([`loadbalancer-evidence.txt`](postman/results/loadbalancer-evidence.txt)):

```text
Call 1 -> HTTP 200 | X-Student-Service-Instance=student-service:8084
Call 2 -> HTTP 200 | X-Student-Service-Instance=student-service:8081
Call 3 -> HTTP 200 | X-Student-Service-Instance=student-service:8084
Call 4 -> HTTP 200 | X-Student-Service-Instance=student-service:8081
Call 5 -> HTTP 200 | X-Student-Service-Instance=student-service:8084
Call 6 -> HTTP 200 | X-Student-Service-Instance=student-service:8081
Call 7 -> HTTP 200 | X-Student-Service-Instance=student-service:8084
Call 8 -> HTTP 200 | X-Student-Service-Instance=student-service:8081
Distribution: student-service:8084=4, student-service:8081=4
```

### 4. Controlled Remote Service Outage Test

Saved in [`postman/results/outage-test.txt`](postman/results/outage-test.txt):

```text
GET /marks/3/details while course-service stopped -> HTTP 503 | {"status":503,"error":"Service Unavailable","message":"Course Service is currently unavailable","path":"/marks/3/details"}
AFTER course-service restart (eurekaUp=True) -> GET /marks/3/details HTTP 200
```

### 5. Database Preservation

Saved in [`postman/results/db-verification.txt`](postman/results/db-verification.txt): `studentdb.students` = **12 rows** (preserved untouched), `coursedb.courses` = `0`, `marksdb.marks` = `0`.

## Screenshot Index

No GUI screenshots have been captured in `screenshots/` yet because no Postman Desktop MCP plugin or GUI automation tool was connected in this session. Folders are ready under:

- `screenshots/eureka/`
- `screenshots/student-service/`
- `screenshots/course-service/`
- `screenshots/marks-service/`
- `screenshots/openfeign/`
- `screenshots/loadbalancer/`
- `screenshots/collection-runner/`

## Current Limitations

- **No API Gateway:** Clients still call services on individual ports (`8081`, `8082`, `8083`).
- **No circuit breaker or fallback:** Outages return `503 Service Unavailable` immediately (Resilience4J is covered in a later exercise).
- **No event-driven messaging:** Communication is synchronous HTTP via OpenFeign.
