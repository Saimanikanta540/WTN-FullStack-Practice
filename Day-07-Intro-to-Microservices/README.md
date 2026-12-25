# Day 07 - Introduction to Microservices (Monolithic Baseline)

[Exercises](#lab-exercises) · [Module dependencies](#exercise-2-module-dependencies) · [Monolithic architecture](#exercise-3-monolithic-architecture-diagram) · [Monolith vs Microservices](#exercise-4-monolithic-vs-microservices) · [Postman import and execution](#postman-import-and-execution) · [Screenshot index](#screenshot-index)

## Objective

Build a **modular monolithic** Spring Boot Student Management application containing four domain modules (`Student`, `Course`, `Department`, and `Marks`), document the dependencies between modules, draw the monolithic architecture, and compare monolithic vs. microservices architectures to prepare for splitting into microservices.

## Lab Exercises

1. **Exercise 1: Monolithic Student Management Application**
   - Packaged by domain feature under `com.wtn.monolith`:
     - **`department/`** — `Department`, `DepartmentRequest`, `DepartmentRepository`, `DepartmentService`, `DepartmentController`
     - **`course/`** — `Course`, `CourseRequest`, `CourseRepository`, `CourseService`, `CourseController`
     - **`student/`** — `Student`, `StudentRequest`, `StudentRepository`, `StudentService`, `StudentController`
     - **`marks/`** — `Marks`, `MarksRequest`, `MarksSummary`, `MarksRepository`, `MarksService`, `MarksController`
     - **`common/`** — shared `GlobalExceptionHandler`, `ResourceNotFoundException`, `ConflictException`, and `OpenApiConfig`
   - All four modules are deployed together in **one Spring Boot JAR** sharing **one MySQL database** (`studentdb`) on port `8000`.

## Exercise 2: Module Dependencies

The dependency graph is intentionally **acyclic** so each module can later be extracted into its own microservice cleanly:

| Module | Depends On | How It Depends | Database FK |
|---|---|---|---|
| **Department** (`department/`) | *(none)* | Base reference module | — |
| **Course** (`course/`) | *(none)* | Base reference module | — |
| **Student** (`student/`) | **Department** (`DepartmentService`) | Validates `departmentId` when creating, updating, or filtering students by department | `students.department_id → departments.department_id` |
| **Marks** (`marks/`) | **Student** (`StudentService`), **Course** (`CourseService`) | Validates both `studentId` and `courseId` exist, attaches student/course info, and computes grade summaries | `marks.student_id → students.student_id`, `marks.course_id → courses.course_id` |

**Deletion order & integrity:** Deleting a referenced `Department`, `Course`, or `Student` returns `409 Conflict` until dependent records are removed (so `Marks` must be deleted before its `Student` or `Course`, and `Student` before its `Department`).

```mermaid
flowchart LR
    Marks["Marks Module"] --> Student["Student Module"]
    Marks --> Course["Course Module"]
    Student --> Department["Department Module"]
```

## Exercise 3: Monolithic Architecture Diagram

```mermaid
flowchart TD
    Client["Client (Browser / Postman / Swagger UI)"] --> App["Single Spring Boot Process (Port 8000)"]

    subgraph App["Monolithic Application (Single Deployable JAR)"]
        Dept["Department Module<br/>/departments"]
        Course["Course Module<br/>/courses"]
        Student["Student Module<br/>/students"]
        Marks["Marks Module<br/>/marks"]
        Common["Common Layer<br/>GlobalExceptionHandler & OpenAPI"]

        Student --> Dept
        Marks --> Student
        Marks --> Course
    end

    Dept --> DB[("Single Shared MySQL Database<br/>studentdb")]
    Course --> DB
    Student --> DB
    Marks --> DB
```

## Exercise 4: Monolithic vs. Microservices

| Aspect | Monolithic Architecture (Day 07) | Microservices Architecture (Days 08+) |
|---|---|---|
| **Deployment Unit** | Single deployable JAR containing all modules | Separate independently deployable Spring Boot services (e.g., `8081`, `8082`, `8083`) |
| **Communication** | In-process Java method calls (`DepartmentService`, `StudentService`, `CourseService`) | Network calls over HTTP/REST (OpenFeign, LoadBalancer) or messaging (Kafka) |
| **Database** | Single shared database (`studentdb`) with cross-table foreign keys | Database-per-service (each service owns its own schema/data) |
| **Scaling** | Must scale the entire application even if only `Marks` gets heavy traffic | Scale each service independently based on demand |
| **Fault Isolation** | An unhandled crash or OOM in one module can bring down the whole app | Failures are isolated; resilience patterns (Circuit Breaker) handle partial outages |
| **Development Complexity** | Simple to build, debug, run, and test locally | Higher operational overhead (service discovery, API gateway, distributed tracing, eventual consistency) |
| **Technology Flexibility** | Single runtime/language/framework stack | Each service can pick the stack best suited to its domain |
| **Transactions** | Local ACID transactions across tables | Distributed/eventual consistency (Sagas, events) |

## Technologies Used

- Java 21
- Spring Boot 4.2.1
- Spring Web MVC & Spring Data JPA (Hibernate)
- Jakarta Bean Validation
- Springdoc OpenAPI 3.2.1 & Swagger UI
- MySQL Connector/J (`studentdb`) / H2 (test scope)
- JUnit 5 & `MockMvc`
- Maven Wrapper

## Project Structure

```text
Day-07-Intro-to-Microservices/
├── src/
│   ├── main/
│   │   ├── java/com/wtn/monolith/
│   │   │   ├── MonolithApplication.java
│   │   │   ├── common/
│   │   │   │   ├── config/OpenApiConfig.java
│   │   │   │   └── exception/ (ConflictException, ResourceNotFoundException, GlobalExceptionHandler)
│   │   │   ├── department/ (Department, DepartmentRequest, DepartmentRepository, DepartmentService, DepartmentController)
│   │   │   ├── course/ (Course, CourseRequest, CourseRepository, CourseService, CourseController)
│   │   │   ├── student/ (Student, StudentRequest, StudentRepository, StudentService, StudentController)
│   │   │   └── marks/ (Marks, MarksRequest, MarksSummary, MarksRepository, MarksService, MarksController)
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/wtn/monolith/
│           └── MonolithApplicationTests.java
├── postman/
│   └── Day-07-Intro-to-Microservices.postman_collection.json
├── reports/
│   └── surefire/
│       ├── com.wtn.monolith.MonolithApplicationTests.txt
│       └── TEST-com.wtn.monolith.MonolithApplicationTests.xml
├── screenshots/
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Running the Application & Tests

### Run automated tests (no MySQL required)

```powershell
cd D:\WTN-FullStack-Practice\Day-07-Intro-to-Microservices
.\mvnw.cmd clean test
```

### Run locally with MySQL

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = Read-Host "Enter MySQL root password"
cd D:\WTN-FullStack-Practice\Day-07-Intro-to-Microservices
.\mvnw.cmd spring-boot:run
```

Swagger UI: `http://localhost:8000/swagger-ui.html` · OpenAPI JSON: `http://localhost:8000/v3/api-docs`

## Test Execution Summary

Executed on 25 December 2026 via `.\mvnw.cmd clean test` (**BUILD SUCCESS**):

- [`MonolithApplicationTests`](reports/surefire/com.wtn.monolith.MonolithApplicationTests.txt) ([XML](reports/surefire/TEST-com.wtn.monolith.MonolithApplicationTests.xml)): **5 tests run, 0 failures, 0 errors, 0 skipped**
  - Full cross-module flow (`Department → Student → Course → Marks → Summary → Update`)
  - Deleting referenced department/course/student returns `409 Conflict`
  - Department & Course CRUD lifecycle and duplicate conflict checks
  - Marks validation (`400`) and missing student/course (`404`)
  - OpenAPI spec exposes all four modules

## Postman Import and Execution

A **Collection v2.1.0** file is provided at [Day-07-Intro-to-Microservices.postman_collection.json](postman/Day-07-Intro-to-Microservices.postman_collection.json) (**WTN Day 07 | Monolithic Student Management (Intro to Microservices)**).

- **Feature folders (5):** `Department Module` (4), `Course Module` (4), `Student Module` (5), `Marks Module` (7), `Dependency Guards and Cleanup` (7)
- **Requests:** 27 requests with pre-request scripts, assertions, and collection variables (`baseUrl`, `run`, `deptId`, `courseId`, `studentId`, `marksId`)
- **Collection variable:** `baseUrl` = `http://localhost:8000`
- **Credentials / tokens:** None included

> **Note:** Collection JSON is validated for v2.1 structure and absence of secrets. It has **not** yet been run live against MySQL because `DB_PASSWORD` was not set in the session.

### Run in Postman Desktop

1. Start Day 07 on `http://localhost:8000`.
2. In Postman Desktop, choose **Import → Files** and select [Day-07-Intro-to-Microservices.postman_collection.json](postman/Day-07-Intro-to-Microservices.postman_collection.json).
3. Select **No Environment** and run all 5 folders / 27 requests **in order** with **Iterations = 1**.
4. The last folder checks all three `409 Conflict` dependency guards and deletes the test records in reverse dependency order (`Marks → Student → Course → Department`).

### Run via Newman CLI

```powershell
npx --yes newman@6.2.3 run postman/Day-07-Intro-to-Microservices.postman_collection.json -r cli,junit --reporter-junit-export postman/results/newman.xml
```

## Screenshot Index

No screenshots have been added to `screenshots/` yet. Recommended captures:

- `01-swagger-four-modules.png` — Swagger UI showing all four modules (`Department Module`, `Course Module`, `Student Module`, `Marks Module`).
- `02-marks-summary.jpg` — `GET /marks/student/{studentId}/summary` response showing calculated total, average, and overall grade.
- `03-dependency-conflict-409.jpg` — `DELETE /departments/{id}` (or `/courses` or `/students`) returning `409 Conflict` while referenced.
- `04-postman-runner-summary.jpg` — Postman Desktop runner summary after running all 27 requests.
- `05-mvn-test-pass.png` — Terminal output showing `Tests run: 5, Failures: 0, Errors: 0, Skipped: 0` and `BUILD SUCCESS`.
