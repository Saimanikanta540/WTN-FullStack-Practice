# Day 05 - Spring Testing and Mocking

[Lab exercises](#lab-exercises) · [Test coverage summary](#test-coverage-summary) · [Execution reports](#execution-reports) · [Postman import and execution](#postman-import-and-execution) · [Screenshot index](#screenshot-index)

## Objective

Add comprehensive automated testing for the Spring Boot Student Management application using **JUnit 5**, **Mockito** unit tests for `StudentService`, and **MockMvc** integration tests for the REST API endpoints.

## Lab Exercises

1. **Exercise 1: JUnit tests for `StudentService`**
   - Implemented in [`StudentServiceTest.java`](src/test/java/com/wtn/student_managment/service/StudentServiceTest.java) using JUnit 5 and `@ExtendWith(MockitoExtension.class)`.
2. **Exercise 2: Required `StudentService` scenarios**
   - **Student creation:** valid creation, resolving `Address` / `Department` / `Course` relationships, duplicate email (`DuplicateStudentException`), and invalid marks (`InvalidMarksException`).
   - **Student retrieval:** `getStudentById`, `getAllStudents`, `getStudentsByDepartment`, `getStudentsByName`, `getStudentsByMarksGreaterThan`, `getStudentsPaginated`, and `getStudentsSorted`.
   - **Student not found:** `getStudentById`, `updateStudent`, and `deleteStudent` all throw `StudentNotFoundException` without mutating the repository.
   - **Student deletion:** detaches shared `courses` and `department` relationships before calling `studentRepository.delete(...)`.
3. **Exercise 3: Mockito annotations and stubbing**
   - `@Mock`: `StudentRepository`, `DepartmentRepository`, `CourseRepository`
   - `@InjectMocks`: `StudentService`
   - `when()` / `thenReturn()` (plus `thenAnswer()` where returning the mutated argument)
   - `verify()` (including `never()`, `times()`, `verifyNoInteractions()`, and `ArgumentCaptor`)
4. **Exercise 4: Integration tests with `MockMvc`**
   - Implemented in [`StudentControllerIntegrationTest.java`](src/test/java/com/wtn/student_managment/controller/StudentControllerIntegrationTest.java) (and regression checks in [`StudentManagmentApplicationTests.java`](src/test/java/com/wtn/student_managment/StudentManagmentApplicationTests.java)) using `@SpringBootTest`, `MockMvc`, `@Transactional`, and isolated in-memory H2 in MySQL mode.

## Technologies Used

- Java 21
- Spring Boot 4.2.1
- Spring Web MVC & Spring Data JPA (Hibernate)
- Jakarta Bean Validation (`spring-boot-starter-validation`)
- JUnit 5, Mockito, and Spring `MockMvc` (via `spring-boot-starter-webmvc-test`)
- H2 Database (test scope, MySQL compatibility mode)
- MySQL Connector/J (`studentdb` for runtime)
- Maven Wrapper

## Project Structure

```text
Day-05-Spring-Testing/
├── src/
│   ├── main/
│   │   ├── java/com/wtn/student_managment/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── exception/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── StudentManagmentApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/wtn/student_managment/
│           ├── service/
│           │   └── StudentServiceTest.java
│           ├── controller/
│           │   └── StudentControllerIntegrationTest.java
│           └── StudentManagmentApplicationTests.java
├── postman/
│   └── Day-05-Spring-Testing.postman_collection.json
├── reports/
│   └── surefire/
│       ├── com.wtn.student_managment.service.StudentServiceTest.txt
│       ├── TEST-com.wtn.student_managment.service.StudentServiceTest.xml
│       ├── com.wtn.student_managment.controller.StudentControllerIntegrationTest.txt
│       ├── TEST-com.wtn.student_managment.controller.StudentControllerIntegrationTest.xml
│       ├── com.wtn.student_managment.StudentManagmentApplicationTests.txt
│       └── TEST-com.wtn.student_managment.StudentManagmentApplicationTests.xml
├── screenshots/
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Running Tests & Application

### Run all JUnit, Mockito, and MockMvc tests

No MySQL credentials are required; integration tests run on isolated in-memory H2 in MySQL mode.

```powershell
cd D:\WTN-FullStack-Practice\Day-05-Spring-Testing
.\mvnw.cmd clean test
```

### Run the application locally

Set database credentials as environment variables (do not commit credentials) and ensure port `8000` is free:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
cd D:\WTN-FullStack-Practice\Day-05-Spring-Testing
.\mvnw.cmd spring-boot:run
```

## Test Coverage Summary

Executed on 25 December 2026 via `.\mvnw.cmd clean test` (**BUILD SUCCESS**):

| Test Class | Type | Tests | Failures | Errors | Skipped | Time |
|---|---|---:|---:|---:|---:|---:|
| `StudentServiceTest` | JUnit 5 + Mockito unit tests | 16 | 0 | 0 | 0 | 1.202 s |
| `StudentControllerIntegrationTest` | Spring Boot + `MockMvc` integration tests | 8 | 0 | 0 | 0 | 17.430 s |
| `StudentManagmentApplicationTests` | Spring Boot + `MockMvc` regression tests | 9 | 0 | 0 | 0 | 2.108 s |
| **Total** | | **33** | **0** | **0** | **0** | **36.162 s total build** |

### `StudentServiceTest` (16 unit tests)

- **Student creation (4):** valid create, resolving address/department/courses, duplicate email throws `DuplicateStudentException` (`save` never called), invalid marks (`null`, `-0.1`, `100.1`, `150.0`, `NaN`, `Infinity`) throw `InvalidMarksException` (no repository interactions).
- **Student retrieval (3):** `getStudentById` found, `getAllStudents`, and query delegation (department, name, marks greater than, pagination, sorting).
- **Student not found (3):** `getStudentById`, `updateStudent`, and `deleteStudent` throw `StudentNotFoundException` without saving or deleting.
- **Update & marks (3):** valid update, duplicate email on update throws `DuplicateStudentException`, `updateMarks` valid and out-of-range.
- **Student deletion (1):** detaches shared `courses` and `department` before calling `delete(...)` (checked via `ArgumentCaptor`).
- **Course enrollment (2):** enroll in new course and remove student from course.

### `StudentControllerIntegrationTest` (8 `MockMvc` integration tests)

- Full CRUD lifecycle: `POST /students` (`201`) → `GET /students` (`200`) → `GET /students/{id}` (`200`) → `PUT /students/{id}` (`200`) → `DELETE /students/{id}` (`204`, empty body) → `GET /students/{id}` (`404`).
- Missing student returns `404` on `GET`, `PUT`, and `DELETE`.
- `POST /students` validation errors return `400` with `fieldErrors` and no `trace`.
- Duplicate email returns `409` on create (case-insensitive) and update.
- `PATCH /students/{id}/marks` accepts valid marks (`200`) and rejects `101` (`400`).
- Malformed JSON and invalid path variable type (`GET /students/not-a-number`) return safe `400`.
- Filters, pagination, sorting, JPQL course query, address, and student courses endpoints.
- Course enrollment (`POST`) and removal (`DELETE`) endpoints.

## Execution Reports

Preserved Maven Surefire reports (copied from `target/surefire-reports/` so they remain available after `mvn clean`):

- [StudentServiceTest summary](reports/surefire/com.wtn.student_managment.service.StudentServiceTest.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.service.StudentServiceTest.xml)
- [StudentControllerIntegrationTest summary](reports/surefire/com.wtn.student_managment.controller.StudentControllerIntegrationTest.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.controller.StudentControllerIntegrationTest.xml)
- [StudentManagmentApplicationTests summary](reports/surefire/com.wtn.student_managment.StudentManagmentApplicationTests.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.StudentManagmentApplicationTests.xml)

## Postman Import and Execution

A **Collection v2.1.0** file is provided at [Day-05-Spring-Testing.postman_collection.json](postman/Day-05-Spring-Testing.postman_collection.json) (**WTN Day 05 | Spring Testing and Mocking**).

- **Feature folders (4):** `Student CRUD` (6), `Student Not Found` (3), `Validation and Error Handling` (5), `Pagination and Sorting` (2)
- **Requests:** 16 requests with pre-request scripts, assertions, and collection variables (`baseUrl`, `run`, `tempId`)
- **Collection variable:** `baseUrl` = `http://localhost:8000`
- **Credentials / tokens:** None included

> **Note:** The collection JSON has been validated for Collection v2.1 structure and absence of secrets. It has **not** yet been run live against a Day 05 server instance on port `8000` because port `8000` was already occupied and `DB_PASSWORD` was not set in the session.

### Run in Postman Desktop

1. Stop any other service using port `8000` and start Day 05 (`.\mvnw.cmd spring-boot:run`).
2. In Postman Desktop, select **Import → Files** and choose [Day-05-Spring-Testing.postman_collection.json](postman/Day-05-Spring-Testing.postman_collection.json).
3. Select **No Environment** (the collection supplies `baseUrl`).
4. Open **Run collection**, keep all 4 folders and 16 requests selected **in order**, set **Iterations** to `1`, and click **Run**.

### Run via Newman CLI

```powershell
npx --yes newman@6.2.3 run postman/Day-05-Spring-Testing.postman_collection.json -r cli,junit --reporter-junit-export postman/results/newman.xml
```

## Screenshot Index

No screenshots have been added to `screenshots/` yet. Recommended captures for submission:

- `01-mvn-test-pass.png` — terminal output of `.\mvnw.cmd clean test` showing `Tests run: 33, Failures: 0, Errors: 0, Skipped: 0` and `BUILD SUCCESS`.
- `02-ide-test-runner.png` — IDE test runner tree showing green results for `StudentServiceTest`, `StudentControllerIntegrationTest`, and `StudentManagmentApplicationTests`.
- `03-postman-runner-summary.jpg` — Postman Desktop runner summary after running the Day 05 collection against `http://localhost:8000`.
