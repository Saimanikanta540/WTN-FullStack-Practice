# Day 06 - API Documentation using OpenAPI

[Lab exercises](#lab-exercises) · [Swagger UI & OpenAPI URLs](#swagger-ui--openapi-urls) · [Test coverage summary](#test-coverage-summary) · [Postman import and execution](#postman-import-and-execution) · [Screenshot index](#screenshot-index)

## Objective

Integrate **Springdoc OpenAPI 3** and **Swagger UI** into the Spring Boot Student Management application, documenting all `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` endpoints with descriptions, request parameters, HTTP response codes, and schemas.

## Lab Exercises

1. **Exercise 1: Integrate Springdoc OpenAPI**
   - Added `org.springdoc:springdoc-openapi-starter-webmvc-ui:3.2.1` (compatible with Spring Boot `4.2.1`) in [`pom.xml`](pom.xml).
   - Configured API metadata (`title`, `version`, `description`, `contact`, `license`, and `http://localhost:8000` server) in [`OpenApiConfig.java`](src/main/java/com/wtn/student_managment/config/OpenApiConfig.java).
   - Configured explicit endpoints and UI sorting in [`application.properties`](src/main/resources/application.properties).
2. **Exercise 2: Document `GET`, `POST`, `PUT`, `DELETE` (and `PATCH`) APIs**
   - Documented all endpoints across:
     - [`StudentController.java`](src/main/java/com/wtn/student_managment/controller/StudentController.java) (18 operations across `GET`, `POST`, `PUT`, `PATCH`, `DELETE`)
     - [`DepartmentController.java`](src/main/java/com/wtn/student_managment/controller/DepartmentController.java) (4 operations across `POST`, `GET`)
     - [`CourseController.java`](src/main/java/com/wtn/student_managment/controller/CourseController.java) (4 operations across `POST`, `GET`)
3. **Exercise 3: Add descriptions, request parameters, response codes, and schemas**
   - Added `@Tag`, `@Operation`, `@Parameter` (with descriptions and examples), `@ApiResponses` / `@ApiResponse` (`200`, `201`, `204`, `400`, `404`, `409`), and `@Content` schema references.
   - Annotated DTOs & entities with `@Schema`: [`StudentRequest.java`](src/main/java/com/wtn/student_managment/dto/StudentRequest.java), [`ApiErrorResponse.java`](src/main/java/com/wtn/student_managment/dto/ApiErrorResponse.java), [`Student.java`](src/main/java/com/wtn/student_managment/model/Student.java), [`Address.java`](src/main/java/com/wtn/student_managment/model/Address.java), [`Department.java`](src/main/java/com/wtn/student_managment/model/Department.java), and [`Course.java`](src/main/java/com/wtn/student_managment/model/Course.java).
4. **Exercise 4: Open Swagger UI and execute APIs**
   - Verified automatically via [`OpenApiDocumentationTest.java`](src/test/java/com/wtn/student_managment/config/OpenApiDocumentationTest.java) (`/v3/api-docs` returns HTTP `200` with full spec; `/swagger-ui.html` redirects to `/swagger-ui/index.html` which returns HTTP `200`).
   - Follow the [Swagger UI execution guide](#swagger-ui-execution-guide) below to run requests interactively against your local MySQL-backed server.

## Technologies Used

- Java 21
- Spring Boot 4.2.1
- Springdoc OpenAPI 3.2.1 (`springdoc-openapi-starter-webmvc-ui`)
- Swagger UI
- Spring Web MVC & Spring Data JPA (Hibernate)
- Jakarta Bean Validation
- JUnit 5, Mockito & `MockMvc`
- MySQL Connector/J (`studentdb`) / H2 (test scope)
- Maven Wrapper

## Project Structure

```text
Day-06-OpenAPI-Swagger/
├── src/
│   ├── main/
│   │   ├── java/com/wtn/student_managment/
│   │   │   ├── config/
│   │   │   │   └── OpenApiConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── DepartmentController.java
│   │   │   │   └── CourseController.java
│   │   │   ├── dto/
│   │   │   │   ├── StudentRequest.java
│   │   │   │   └── ApiErrorResponse.java
│   │   │   ├── exception/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── StudentManagmentApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/com/wtn/student_managment/
│           ├── config/
│           │   └── OpenApiDocumentationTest.java
│           ├── controller/
│           │   └── StudentControllerIntegrationTest.java
│           ├── service/
│           │   └── StudentServiceTest.java
│           └── StudentManagmentApplicationTests.java
├── postman/
│   └── Day-06-OpenAPI-Swagger.postman_collection.json
├── reports/
│   └── surefire/
├── screenshots/
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Running the Application & Tests

### Run all automated tests (no MySQL required)

```powershell
cd D:\WTN-FullStack-Practice\Day-06-OpenAPI-Swagger
.\mvnw.cmd clean test
```

### Run the application locally (MySQL)

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = Read-Host "Enter MySQL root password"
cd D:\WTN-FullStack-Practice\Day-06-OpenAPI-Swagger
.\mvnw.cmd spring-boot:run
```

## Swagger UI & OpenAPI URLs

Once the server is running on `http://localhost:8000`:

- **Swagger UI:** `http://localhost:8000/swagger-ui.html` (redirects to `/swagger-ui/index.html`)
- **OpenAPI 3 JSON Spec:** `http://localhost:8000/v3/api-docs`

### Swagger UI Execution Guide

1. Open `http://localhost:8000/swagger-ui.html` in your browser.
2. Expand **Students**, **Departments**, or **Courses** (grouped alphabetically; endpoints sorted by HTTP method).
3. Click any endpoint → **Try it out** → enter parameters or edit the sample JSON payload → **Execute**.
4. Verify the live response body, status code, and duration, and compare against the documented schemas under **Schemas** at the bottom of the page.

## Documented Endpoints Summary

### Students (`/students`)

| Method | Path | Summary | Documented Responses |
|---|---|---|---|
| `GET` | `/students` | Get all students | `200` |
| `GET` | `/students/{id}` | Get student by ID | `200`, `400`, `404` |
| `GET` | `/students/department/{department}` | Find students by department name | `200` |
| `GET` | `/students/name/{name}` | Find students by exact name | `200` |
| `GET` | `/students/marks/{marks}` | Find students with marks greater than threshold | `200` |
| `GET` | `/students/paginated` | Get paginated students | `200`, `400` |
| `GET` | `/students/sorted` | Get sorted students | `200`, `400` |
| `GET` | `/students/jpql/marks` | JPQL: Students with minimum marks | `200` |
| `GET` | `/students/jpql/department` | JPQL: Students by department and minimum marks | `200` |
| `GET` | `/students/jpql/course` | JPQL: Students enrolled in a course | `200` |
| `GET` | `/students/{id}/address` | Get student address | `200`, `404` |
| `GET` | `/students/{id}/courses` | Get student courses | `200`, `404` |
| `POST` | `/students` | Create a new student | `201`, `400`, `404`, `409` |
| `POST` | `/students/{studentId}/courses/{courseId}` | Enroll student in a course | `200`, `404` |
| `PUT` | `/students/{id}` | Update an existing student | `200`, `400`, `404`, `409` |
| `PATCH` | `/students/{id}/marks` | Update student marks | `200`, `400`, `404` |
| `DELETE` | `/students/{id}` | Delete a student | `204`, `404` |
| `DELETE` | `/students/{studentId}/courses/{courseId}` | Remove student from a course | `200`, `404` |

### Departments (`/departments`)

| Method | Path | Summary | Documented Responses |
|---|---|---|---|
| `GET` | `/departments` | Get all departments | `200` |
| `GET` | `/departments/{id}` | Get department by ID | `200`, `404` |
| `GET` | `/departments/{id}/students` | Get students in a department | `200`, `404` |
| `POST` | `/departments` | Create a department | `201`, `400`, `409` |

### Courses (`/courses`)

| Method | Path | Summary | Documented Responses |
|---|---|---|---|
| `GET` | `/courses` | Get all courses | `200` |
| `GET` | `/courses/{id}` | Get course by ID | `200`, `404` |
| `GET` | `/courses/{id}/students` | Get students enrolled in a course | `200`, `404` |
| `POST` | `/courses` | Create a course | `201`, `400`, `409` |

## Test Coverage Summary

Executed on 25 December 2026 via `.\mvnw.cmd clean test` (**BUILD SUCCESS**):

| Test Class | Tests | Failures | Errors | Skipped | Time |
|---|---:|---:|---:|---:|---:|
| `OpenApiDocumentationTest` | 2 | 0 | 0 | 0 | 14.580 s |
| `StudentControllerIntegrationTest` | 8 | 0 | 0 | 0 | 3.825 s |
| `StudentServiceTest` | 16 | 0 | 0 | 0 | 1.341 s |
| `StudentManagmentApplicationTests` | 9 | 0 | 0 | 0 | 2.555 s |
| **Total** | **35** | **0** | **0** | **0** | **46.184 s total build** |

Preserved Surefire reports are saved under `reports/surefire/`:

- [OpenApiDocumentationTest summary](reports/surefire/com.wtn.student_managment.config.OpenApiDocumentationTest.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.config.OpenApiDocumentationTest.xml)
- [StudentControllerIntegrationTest summary](reports/surefire/com.wtn.student_managment.controller.StudentControllerIntegrationTest.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.controller.StudentControllerIntegrationTest.xml)
- [StudentServiceTest summary](reports/surefire/com.wtn.student_managment.service.StudentServiceTest.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.service.StudentServiceTest.xml)
- [StudentManagmentApplicationTests summary](reports/surefire/com.wtn.student_managment.StudentManagmentApplicationTests.txt) · [XML](reports/surefire/TEST-com.wtn.student_managment.StudentManagmentApplicationTests.xml)

## Postman Import and Execution

A **Collection v2.1.0** file is provided at [Day-06-OpenAPI-Swagger.postman_collection.json](postman/Day-06-OpenAPI-Swagger.postman_collection.json) (**WTN Day 06 | API Documentation using OpenAPI**).

- **Feature folders (4):** `OpenAPI and Swagger UI` (2), `Student CRUD` (6), `Departments and Courses` (2), `Documented Error Responses` (2)
- **Requests:** 12 requests with pre-request scripts, assertions, and collection variables (`baseUrl`, `run`, `tempId`)
- **Collection variable:** `baseUrl` = `http://localhost:8000`
- **Credentials / tokens:** None included

> **Note:** The collection JSON has been validated for Collection v2.1 structure and absence of secrets. It has **not** yet been run live against a MySQL-backed Day 06 server because `DB_PASSWORD` was not set in the session.

### Run in Postman Desktop

1. Start Day 06 on `http://localhost:8000`.
2. In Postman Desktop, select **Import → Files** and choose [Day-06-OpenAPI-Swagger.postman_collection.json](postman/Day-06-OpenAPI-Swagger.postman_collection.json).
3. Select **No Environment** (the collection supplies `baseUrl`).
4. Run all 4 folders / 12 requests **in order** with **Iterations = 1**.

### Run via Newman CLI

```powershell
npx --yes newman@6.2.3 run postman/Day-06-OpenAPI-Swagger.postman_collection.json -r cli,junit --reporter-junit-export postman/results/newman.xml
```

## Screenshot Index

No screenshots have been added to `screenshots/` yet. Recommended captures for submission:

- `01-swagger-ui-overview.png` — Swagger UI (`http://localhost:8000/swagger-ui.html`) showing Students, Departments, and Courses tags and API title.
- `02-swagger-post-student.png` — Executing `POST /students` via **Try it out** in Swagger UI (`201 Created`).
- `03-swagger-get-students.png` — Executing `GET /students` in Swagger UI (`200 OK`).
- `04-swagger-put-student.png` — Executing `PUT /students/{id}` in Swagger UI (`200 OK`).
- `05-swagger-delete-student.png` — Executing `DELETE /students/{id}` in Swagger UI (`204 No Content`).
- `06-swagger-schemas.png` — **Schemas** section showing `Student`, `StudentRequest`, `Address`, `Department`, `Course`, and `ApiErrorResponse`.
- `07-v3-api-docs.png` — Browser/Postman output of `GET /v3/api-docs` (`200 OK`).
- `08-mvn-test-pass.png` — Terminal output of `.\mvnw.cmd clean test` showing `Tests run: 35, Failures: 0, Errors: 0, Skipped: 0`.
