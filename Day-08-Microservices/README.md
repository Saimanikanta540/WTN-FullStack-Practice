# Day 08 - Convert Monolith into Microservices

[Architecture](#microservices-architecture-diagram) · [Ports & databases](#port-and-database-configuration) · [API endpoints](#api-endpoints) · [Running locally](#starting-each-microservice) · [Postman & verified results](#verified-execution-results) · [Screenshot index](#screenshot-index)

## Objective

Convert the Day 07 monolithic Student Management application into **three independent Spring Boot microservices** (`student-service`, `course-service`, and `marks-service`), each with its own Maven project, port, REST API, validation, exception handling, and dedicated MySQL database.

No service discovery (Eureka), OpenFeign, API Gateway, Resilience4J, Kafka, Docker, or Kubernetes are introduced in this exercise.

## Wipro Exercise Requirements

1. **Exercise 1:** Create three independent Spring Boot projects (`student-service` on `8081`, `course-service` on `8082`, `marks-service` on `8083`).
2. **Exercise 2:** Implement separate REST controllers, services, repositories, entities, validation, and exception handling for each service.
3. **Exercise 3:** Configure separate databases (`studentdb`, `coursedb`, `marksdb`) with no cross-database foreign keys or JPA relationships.
4. **Exercise 4:** Test each service independently using Postman/Newman and verify independent operation.

## Technologies Used

- Java 21
- Spring Boot 4.2.1 (independent `pom.xml` per service — no shared Maven parent)
- Spring Web MVC
- Spring Data JPA (Hibernate 7.4.18)
- Jakarta Bean Validation
- MySQL 8.0 (`localhost:3306`)
- H2 Database (test scope)
- JUnit 5 & `MockMvc`
- Maven Wrapper & Newman (CLI Postman runner)

## Microservices Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Postman / Browser / curl)"]

    Client --> S["student-service<br/>Port 8081"]
    Client --> C["course-service<br/>Port 8082"]
    Client --> M["marks-service<br/>Port 8083"]

    S --> SDB[("MySQL: studentdb<br/>table: students")]
    C --> CDB[("MySQL: coursedb<br/>table: courses")]
    M --> MDB[("MySQL: marksdb<br/>table: marks<br/>scalar student_id, course_id")]
```

## How the Day 07 Monolith Was Separated

| Day 07 Monolith Module | Day 08 Microservice | Key Changes |
|---|---|---|
| `com.wtn.monolith.student` | `student-service` (`8081`) | Extracted into standalone project; mapped to existing `studentdb.students` using scalar `department` column (legacy `marks`, `address_id`, `department_id` columns preserved untouched). |
| `com.wtn.monolith.course` | `course-service` (`8082`) | Extracted into standalone project with its own `coursedb.courses` table; added `courseCode` and `description` fields with unique checks on both `courseName` and `courseCode`. |
| `com.wtn.monolith.marks` | `marks-service` (`8083`) | Extracted into standalone project with its own `marksdb.marks` table; replaced `@ManyToOne Student` and `@ManyToOne Course` JPA relations with scalar `studentId` and `courseId` identifiers (no cross-database FKs). |
| `com.wtn.monolith.common` | Per-service `exception/` | Each service owns its own custom exceptions and `GlobalExceptionHandler` — zero shared Java classes between services. |

*(Day 07's `department` module is not extracted as a separate service in Day 08; `student-service` keeps `department` as a scalar field compatible with the existing `studentdb.students.department` column.)*

## Service Responsibilities

- **`student-service`**: Manages student profiles (`studentId`, `studentName`, `department`, `email`), validates required fields and email format, enforces case-insensitive email uniqueness.
- **`course-service`**: Manages course catalog (`courseId`, `courseName`, `courseCode`, `description`), normalizes `courseCode` to uppercase, enforces unique name and code.
- **`marks-service`**: Stores exam scores (`marksId`, `studentId`, `courseId`, `marks`), validates `marks` between `0` and `100`, supports lookup by `studentId` and `courseId`.

## Port and Database Configuration

| Service | Port | Base URL | Application Name | MySQL Database | DDL Mode | Table |
|---|---:|---|---|---|---|---|
| `student-service` | `8081` | `http://localhost:8081` | `student-service` | `studentdb` (reused) | `validate` | `students` |
| `course-service` | `8082` | `http://localhost:8082` | `course-service` | `coursedb` (created) | `validate` | `courses` |
| `marks-service` | `8083` | `http://localhost:8083` | `marks-service` | `marksdb` (created) | `validate` | `marks` |

### Database Setup (Safe & Additive)

Run [`database/setup.sql`](database/setup.sql) once against the existing MySQL 8.0 server on `localhost:3306`. It:

- Reuses `studentdb` without dropping, truncating, or altering any existing tables or legacy columns (`12` existing rows preserved).
- Creates `coursedb` and `marksdb` only if they do not exist.
- Creates `coursedb.courses` and `marksdb.marks` with `CREATE TABLE IF NOT EXISTS`.
- Uses **no** cross-database foreign keys.

Credentials are read strictly from environment variables (`DB_USERNAME`, defaulting to `root`, and `DB_PASSWORD`). No passwords are hardcoded.

## Starting Each Microservice

Open three separate PowerShell terminals (one per service), ensuring `DB_PASSWORD` is set in each (or saved in User environment variables):

```powershell
# Terminal 1 — Student Service (8081)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-08-Microservices\student-service
.\mvnw.cmd spring-boot:run

# Terminal 2 — Course Service (8082)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-08-Microservices\course-service
.\mvnw.cmd spring-boot:run

# Terminal 3 — Marks Service (8083)
$env:DB_USERNAME = "root"
cd D:\WTN-FullStack-Practice\Day-08-Microservices\marks-service
.\mvnw.cmd spring-boot:run
```

### Run Maven Tests Independently (No MySQL Required)

```powershell
cd D:\WTN-FullStack-Practice\Day-08-Microservices\student-service; .\mvnw.cmd clean test
cd D:\WTN-FullStack-Practice\Day-08-Microservices\course-service;  .\mvnw.cmd clean test
cd D:\WTN-FullStack-Practice\Day-08-Microservices\marks-service;   .\mvnw.cmd clean test
```

## API Endpoints

### Student Service (`http://localhost:8081`)

| Method | Path | Description | Status Codes |
|---|---|---|---|
| `GET` | `/students` | List all students | `200` |
| `GET` | `/students/{id}` | Get student by ID | `200`, `400`, `404` |
| `POST` | `/students` | Create student | `201`, `400`, `409` |
| `PUT` | `/students/{id}` | Update student | `200`, `400`, `404`, `409` |
| `DELETE` | `/students/{id}` | Delete student | `204`, `404`, `409` |

### Course Service (`http://localhost:8082`)

| Method | Path | Description | Status Codes |
|---|---|---|---|
| `GET` | `/courses` | List all courses | `200` |
| `GET` | `/courses/{id}` | Get course by ID | `200`, `404` |
| `POST` | `/courses` | Create course | `201`, `400`, `409` |
| `PUT` | `/courses/{id}` | Update course | `200`, `400`, `404`, `409` |
| `DELETE` | `/courses/{id}` | Delete course | `204`, `404` |

### Marks Service (`http://localhost:8083`)

| Method | Path | Description | Status Codes |
|---|---|---|---|
| `GET` | `/marks` | List all marks records | `200` |
| `GET` | `/marks/{id}` | Get marks record by ID | `200`, `404` |
| `GET` | `/marks/student/{studentId}` | List marks by student ID | `200` |
| `GET` | `/marks/course/{courseId}` | List marks by course ID | `200` |
| `POST` | `/marks` | Create marks record (`0–100`) | `201`, `400` |
| `PUT` | `/marks/{id}` | Update marks record (`0–100`) | `200`, `400`, `404` |
| `DELETE` | `/marks/{id}` | Delete marks record | `204`, `404` |

## Example Request & Response Bodies

**Create Student (`POST http://localhost:8081/students`)**
```json
// Request
{ "studentName": "Day08 Student", "department": "CSE", "email": "day08@example.test" }

// Response (201 Created)
{ "studentId": 18, "studentName": "Day08 Student", "department": "CSE", "email": "day08@example.test" }
```

**Create Course (`POST http://localhost:8082/courses`)**
```json
// Request
{ "courseName": "Microservices", "courseCode": "CS401", "description": "Spring Boot microservices" }

// Response (201 Created)
{ "courseId": 1, "courseName": "Microservices", "courseCode": "CS401", "description": "Spring Boot microservices" }
```

**Create Marks (`POST http://localhost:8083/marks`)**
```json
// Request
{ "studentId": 18, "courseId": 1, "marks": 87.5 }

// Response (201 Created)
{ "marksId": 1, "studentId": 18, "courseId": 1, "marks": 87.5 }
```

## Postman Collection Import Instructions

Exported Collection v2.1 file: [`postman/Day-08-Microservices.postman_collection.json`](postman/Day-08-Microservices.postman_collection.json) (**WTN Day 08 | Microservices**).

- **Folders (3):** `Student Service` (10 requests), `Course Service` (10 requests), `Marks Service` (13 requests)
- **Variables:** `studentBaseUrl` (`http://localhost:8081`), `courseBaseUrl` (`http://localhost:8082`), `marksBaseUrl` (`http://localhost:8083`), `studentId`, `courseId`, `marksId`, `runTag`
- **Credentials / tokens:** None included

1. Start all three services on ports `8081`, `8082`, and `8083`.
2. In Postman Desktop, click **Import → Files** and select [`postman/Day-08-Microservices.postman_collection.json`](postman/Day-08-Microservices.postman_collection.json).
3. Select **No Environment**, open **Run collection**, keep all 3 folders / 33 requests **in order**, set **Iterations = 1**, and click **Run**.

*(Re-run via CLI using Newman:)*
```powershell
npx --yes newman@6.2.3 run postman/Day-08-Microservices.postman_collection.json -r cli,junit --reporter-junit-export target/repeat.xml
```

## Verified Execution Results

Executed on **25 December 2026** against live MySQL 8.0 (`localhost:3306`) with all three JARs running simultaneously:

### Maven Build & Test Results

| Service | Tests | Failures | Errors | Skipped | Time | Result |
|---|---:|---:|---:|---:|---:|---|
| `student-service` | 3 | 0 | 0 | 0 | 6.537 s | PASS ([report](postman/results/surefire/student-service.txt)) |
| `course-service` | 3 | 0 | 0 | 0 | 6.650 s | PASS ([report](postman/results/surefire/course-service.txt)) |
| `marks-service` | 3 | 0 | 0 | 0 | 9.698 s | PASS ([report](postman/results/surefire/marks-service.txt)) |
| **Total** | **9** | **0** | **0** | **0** | — | **ALL PASS** |

### Live Newman Collection Run

- **Total requests:** 33 (17 positive, 16 negative) — **0 failed**
- **Total assertions:** 71 — **0 failed**
- **Duration:** 4.8 s (average response time: 59 ms)
- **Preserved reports:** [`newman.xml`](postman/results/newman.xml) · [`newman.txt`](postman/results/newman.txt) · [`summary.json`](postman/results/summary.json) *(response bodies omitted for privacy)*

### Service Independence Verification

Saved in [`postman/results/independence-check.txt`](postman/results/independence-check.txt):

```text
WHILE course-service (PID 13932) STOPPED -> student(8081)=200 course(8082)Up=False marks(8083)=200
AFTER RESTART -> course(8082)=200 (ready=True) student(8081)=200 marks(8083)=200
```

### Database Preservation Check

Saved in [`postman/results/db-verification.txt`](postman/results/db-verification.txt):

- `studentdb.students`: **12 rows** (all existing records preserved)
- `coursedb.courses`: **0 rows** (temporary test record cleaned up)
- `marksdb.marks`: **0 rows** (temporary test record cleaned up)

Startup logs for all three services are preserved in `postman/results/*-startup.log` and `course-restart.log`.

## Screenshot Index

No GUI screenshots have been captured in `screenshots/` yet because no Postman Desktop MCP plugin/GUI automation tool was connected in this session. Capture and save them under:

- `screenshots/student-service/` — `POST`, `GET` all, `GET/{id}`, `PUT`, `DELETE`, `409` duplicate, `400` validation/malformed, `404` missing
- `screenshots/course-service/` — `POST`, `GET` all, `GET/{id}`, `PUT`, `DELETE`, `409` duplicate, `400` validation/malformed, `404` missing
- `screenshots/marks-service/` — `POST`, `GET` all, `GET/{id}`, `GET/student/{id}`, `GET/course/{id}`, `PUT`, `DELETE`, `400` range/missing/malformed, `404` missing
- `screenshots/collection-runner/` — Postman Collection Runner summary (33 requests, 71 assertions)
- `screenshots/application-startup/` — Terminals showing `student-service` (`8081`), `course-service` (`8082`), and `marks-service` (`8083`) running simultaneously

## Monolithic vs. Microservices Differences

| Aspect | Day 07 Monolith | Day 08 Microservices |
|---|---|---|
| Deployable units | 1 JAR (`8000`) | 3 independent JARs (`8081`, `8082`, `8083`) |
| Databases | 1 shared `studentdb` | 3 separate DBs (`studentdb`, `coursedb`, `marksdb`) |
| Data integrity | Cross-table FKs | Scalar IDs (`student_id`, `course_id`), no cross-DB FKs |
| Failure impact | Single failure stops all modules | Stopping `course-service` leaves `student-service` and `marks-service` running (`200 OK`) |
| Build & tests | Single Maven build | Independently buildable and testable services |

## Current Limitations & Preparation for Day 09

- **No remote existence checks:** `marks-service` stores scalar `studentId` and `courseId` without verifying whether those IDs currently exist in `student-service` or `course-service`.
- **Static URLs & no service registry:** Services are reached directly on `localhost:8081`, `8082`, and `8083`.
- **Day 09 preparation:** Next exercise introduces **Eureka Discovery Server**, service registration, and service-to-service communication using **Spring Cloud LoadBalancer** and **OpenFeign** (so `marks-service` can verify remote students and courses).
