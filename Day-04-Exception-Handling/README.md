# Day 04 - Exception Handling and REST API Validation

[Verified results and reports](#verified-results-and-reports) · [Postman import and execution](#postman-import-and-execution) · [Screenshot index](#screenshot-index)

## Objective

Extend the Spring Boot Student Management REST API with custom domain exceptions, global exception handling using `@ControllerAdvice` and `@ExceptionHandler`, and request validation using `@Valid` and Jakarta Bean Validation annotations.

## Lab Exercises

1. **Exercise 1: Custom Exceptions**
   - `StudentNotFoundException` — thrown when a requested student ID does not exist (`404 Not Found`).
   - `DuplicateStudentException` — thrown when creating or updating a student with an email already registered to another student (`409 Conflict`, case-insensitive).
   - `InvalidMarksException` — thrown at the service layer when marks are `null`, non-finite, `< 0`, or `> 100` (`400 Bad Request`).
2. **Exercise 2: Global Exception Handling**
   - Implemented in `GlobalExceptionHandler` using `@ControllerAdvice` and `@ExceptionHandler`.
   - Returns structured JSON error responses without exposing stack traces or internal exception details.
   - Handles `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`, `MethodArgumentNotValidException`, `HttpMessageNotReadableException`, `MethodArgumentTypeMismatchException`, and fallback `Exception`.
3. **Exercise 3: REST API Validation**
   - Uses `spring-boot-starter-validation` with `@Valid` on `POST /students` and `PUT /students/{id}` request bodies (`StudentRequest`).
   - `studentName`: `@NotBlank` (cannot be null, empty, or whitespace).
   - `email`: `@NotBlank` and `@Email` (must be present and valid).
   - `marks`: `@NotNull`, `@DecimalMin("0.0")`, and `@DecimalMax("100.0")` (must be between `0` and `100`).

## Technologies Used

- Java 21
- Spring Boot 4.2.1
- Spring Web MVC
- Spring Data JPA (Hibernate)
- Jakarta Bean Validation (`spring-boot-starter-validation`)
- MySQL Connector/J (`studentdb`)
- H2 Database (isolated test scope)
- Maven Wrapper

## Project Structure

```text
Day-04-Exception-Handling/
├── src/
│   ├── main/
│   │   ├── java/com/wtn/student_managment/
│   │   │   ├── controller/
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── DepartmentController.java
│   │   │   │   └── CourseController.java
│   │   │   ├── dto/
│   │   │   │   └── StudentRequest.java
│   │   │   ├── exception/
│   │   │   │   ├── StudentNotFoundException.java
│   │   │   │   ├── DuplicateStudentException.java
│   │   │   │   ├── InvalidMarksException.java
│   │   │   │   └── GlobalExceptionHandler.java
│   │   │   ├── model/
│   │   │   │   ├── Student.java
│   │   │   │   ├── Address.java
│   │   │   │   ├── Department.java
│   │   │   │   └── Course.java
│   │   │   ├── repository/
│   │   │   │   ├── StudentRepository.java
│   │   │   │   ├── DepartmentRepository.java
│   │   │   │   └── CourseRepository.java
│   │   │   ├── service/
│   │   │   │   ├── StudentService.java
│   │   │   │   ├── DepartmentService.java
│   │   │   │   └── CourseService.java
│   │   │   └── StudentManagmentApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/wtn/student_managment/
│           └── StudentManagmentApplicationTests.java
├── postman/
│   ├── Day-04-Exception-Handling.postman_collection.json
│   └── results/
│       └── newman.xml
├── screenshots/
│   ├── 00-runner-summary.jpg
│   ├── 01-create-valid-student-request.jpg
│   └── 01-create-valid-student.jpg
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Configuration and Running Locally

The application connects to MySQL at `jdbc:mysql://localhost:3306/studentdb` with `spring.jpa.hibernate.ddl-auto=validate` and listens on port `8000`. Error stack traces, default exception messages, and binding errors are disabled in `application.properties`.

Set database credentials as environment variables (do not commit credentials):

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
```

Start the application:

```powershell
cd D:\WTN-FullStack-Practice\Day-04-Exception-Handling
.\mvnw.cmd spring-boot:run
```

Run the automated test suite (uses isolated in-memory H2 in MySQL mode; no MySQL credentials required):

```powershell
.\mvnw.cmd clean test
```

## Exception & Error Response Mapping

All handled exceptions return a consistent JSON structure:

```json
{
  "timestamp": "2026-12-25T07:22:07.460Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/students",
  "fieldErrors": {
    "studentName": "Student name is required",
    "email": "Enter a valid email address",
    "marks": "Marks must be at least 0"
  }
}
```

`fieldErrors` is included only for `MethodArgumentNotValidException` responses.

| Exception / Condition | HTTP Status | Message |
|---|---:|---|
| `StudentNotFoundException` | `404 Not Found` | `Student not found with ID <id>` |
| `DuplicateStudentException` | `409 Conflict` | `Email is already registered` |
| `InvalidMarksException` | `400 Bad Request` | `Marks must be between 0 and 100` |
| `MethodArgumentNotValidException` | `400 Bad Request` | `Validation failed` (+ `fieldErrors`) |
| `HttpMessageNotReadableException` | `400 Bad Request` | `Malformed JSON request` |
| `MethodArgumentTypeMismatchException` | `400 Bad Request` | `Invalid request parameter` |
| Framework 4xx (`ErrorResponse` / `ResponseStatusException`) | `4xx` | Reason phrase or explicit reason |
| Any other `Exception` | `500 Internal Server Error` | `Unexpected server error` |

## Validation Rules (`StudentRequest`)

| Field | Annotations | Validation Message |
|---|---|---|
| `studentName` | `@NotBlank` | `Student name is required` |
| `email` | `@NotBlank`, `@Email` | `Email is required` / `Enter a valid email address` |
| `marks` | `@NotNull`, `@DecimalMin("0.0")`, `@DecimalMax("100.0")` | `Marks are required` / `Marks must be at least 0` / `Marks must be at most 100` |

Note: `PATCH /students/{id}/marks?marks=<value>` enforces the `0–100` range in `StudentService.validateMarks(...)` and throws `InvalidMarksException` (`400 Bad Request`).

## Postman Import and Execution

The exported collection is a single **Collection v2.1.0** file at [Day-04-Exception-Handling.postman_collection.json](postman/Day-04-Exception-Handling.postman_collection.json) (**WTN Day 04 | Exception Handling and Validation**).

- **Feature folders (7):** `Student CRUD`, `Student Not Found`, `Student Name Validation`, `Email Validation`, `Marks Validation`, `Duplicate Student`, `Invalid Request Handling`
- **Requests:** 22 requests with pre-request scripts, response assertions, and variables
- **Collection variable:** `baseUrl` = `http://localhost:8000`
- **Credentials / tokens:** None included

### Run in Postman Desktop

1. Start the Day 04 Spring Boot application on `http://localhost:8000`.
2. In Postman Desktop, select **Import → Files** and choose [Day-04-Exception-Handling.postman_collection.json](postman/Day-04-Exception-Handling.postman_collection.json).
3. Select **No Environment** (the collection supplies `baseUrl`).
4. Open **Run collection**, keep all 7 folders and 22 requests selected **in order**, set **Iterations** to `1`, and enable **Persist responses for a session**.
5. Click **Run**. Pre-request scripts generate a unique `{{run}}` ID and store created student IDs (`{{tempId}}`, `{{zeroId}}`, `{{maxId}}`) for subsequent requests.
6. Confirm all **67 assertions** pass.

> **Database note:** Each full run deletes only the temporary student created in Folder 1 (`Student CRUD`). The two boundary-value students (`marks: 0` and `marks: 100`) created in Folder 5 remain in `studentdb` for review.

### Repeat via Newman CLI

To re-run from `Day-04-Exception-Handling/` without overwriting the preserved report:

```powershell
npx --yes newman@6.2.3 run postman/Day-04-Exception-Handling.postman_collection.json -r cli,junit --reporter-junit-export target/repeat.xml
```

## Verified Results and Reports

- **JUnit / MockMvc tests:** 9 tests run, 0 failures, 0 errors, 0 skipped (run on isolated in-memory H2 in MySQL mode via `StudentManagmentApplicationTests.java`).
  - Covers relationships & JPQL queries, pagination/sorting, invalid paging/sort rejection, service-layer `InvalidMarksException`, `StudentNotFoundException`, boundary marks (`0` and `100`) & duplicate email `409` on update, multi-field `PUT` validation errors, malformed JSON without stack trace, and `500` detail hiding.
- **Postman / Newman execution:** 22 requests, 67 assertions, 0 failures (run on 25 December 2026 against `http://localhost:8000` with MySQL `studentdb`).
  - Preserved JUnit XML report: [postman/results/newman.xml](postman/results/newman.xml)
- **Postman Desktop Runner:** 67/67 assertions passed in 4s 102ms (avg response time 15 ms).

## Screenshot Index

### Summary

- [Postman Desktop Collection Runner summary](screenshots/00-runner-summary.jpg) — 67 passed, 0 failed, 0 errors.

### Request-by-Request Index

| # | Folder | Request | Method & Path | Expected | Screenshot |
|---:|---|---|---|---:|---|
| 1 | Student CRUD | Create valid student | `POST /students` | `201` | [Request](screenshots/01-create-valid-student-request.jpg) · [Response](screenshots/01-create-valid-student.jpg) |
| 2 | Student CRUD | Get all students | `GET /students` | `200` | Pending |
| 3 | Student CRUD | Get existing student | `GET /students/{{tempId}}` | `200` | Pending |
| 4 | Student CRUD | Update with unchanged email | `PUT /students/{{tempId}}` | `200` | Pending |
| 5 | Student CRUD | Delete verified temporary student | `DELETE /students/{{tempId}}` | `204` | Pending |
| 6 | Student Not Found | GET missing student | `GET /students/{{missingId}}` | `404` | Pending |
| 7 | Student Not Found | PUT missing student | `PUT /students/{{missingId}}` | `404` | Pending |
| 8 | Student Not Found | DELETE missing student | `DELETE /students/{{missingId}}` | `404` | Pending |
| 9 | Student Name Validation | Empty name | `POST /students` | `400` | Pending |
| 10 | Student Name Validation | Whitespace name | `POST /students` | `400` | Pending |
| 11 | Student Name Validation | Missing name | `POST /students` | `400` | Pending |
| 12 | Email Validation | Invalid email | `POST /students` | `400` | Pending |
| 13 | Email Validation | Empty email | `POST /students` | `400` | Pending |
| 14 | Marks Validation | Negative marks (`-1`) | `POST /students` | `400` | Pending |
| 15 | Marks Validation | Above maximum (`101`) | `POST /students` | `400` | Pending |
| 16 | Marks Validation | Missing marks | `POST /students` | `400` | Pending |
| 17 | Marks Validation | Accept zero marks (`0`) | `POST /students` | `201` | Pending |
| 18 | Marks Validation | Accept full marks (`100`) | `POST /students` | `201` | Pending |
| 19 | Marks Validation | Service rejects 101 marks | `PATCH /students/{{zeroId}}/marks?marks=101` | `400` | Pending |
| 20 | Duplicate Student | Duplicate email on create | `POST /students` | `409` | Pending |
| 21 | Duplicate Student | Duplicate email on update | `PUT /students/{{maxId}}` | `409` | Pending |
| 22 | Invalid Request Handling | Malformed JSON | `POST /students` | `400` | Pending |
