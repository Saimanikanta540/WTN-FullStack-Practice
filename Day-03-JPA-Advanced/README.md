# Day 03 - Spring Data JPA Advanced Operations

[Verified results and screenshots](#verified-results-and-screenshots) · [Screenshot index](#screenshot-index)

## Objective

Extend the Day 02 Spring Data JPA student management application with pagination, sorting, JPA entity relationships (One-to-One, One-to-Many / Many-to-One, Many-to-Many), and custom JPQL queries backed by the shared MySQL database (`studentdb`).

## Lab Exercises

1. **Exercise 1: Pagination and Sorting**
   - Display students page by page with pagination metadata (`content`, `pageNumber`, `pageSize`, `totalElements`, `totalPages`, `first`, `last`).
   - Sort students by `studentName` or `marks` in ascending or descending order.
   - Combine pagination and sorting in a single endpoint.
   - Retrieve students by department name using the related `Department` entity.
   - Validate pagination and sorting parameters at controller level and return HTTP `400` for invalid values.
2. **Exercise 2: Entity Relationships**
   - **One-to-One:** `Student` ↔ `Address` (owned by `Student` via `address_id`).
   - **One-to-Many / Many-to-One:** `Department` ↔ `Student` (owned by `Student` via `department_id`).
   - **Many-to-Many:** `Student` ↔ `Course` (join table `student_courses` with `student_id` and `course_id`).
3. **Exercise 3: Custom JPQL Queries**
   - Students with marks greater than or equal to a given value.
   - Students in a given department with marks above a given value.
   - Distinct students enrolled in a given course using a JPQL `JOIN`.

## Technologies Used

- Java 21
- Spring Boot 4.2.1
- Spring Web MVC
- Spring Data JPA (Hibernate)
- MySQL Connector/J
- MySQL
- Maven Wrapper

## Project Structure

```text
Day-03-JPA-Advanced/
├── src/
│   ├── main/
│   │   ├── java/com/wtn/student_managment/
│   │   │   ├── controller/
│   │   │   │   ├── StudentController.java
│   │   │   │   ├── DepartmentController.java
│   │   │   │   └── CourseController.java
│   │   │   ├── dto/
│   │   │   │   └── StudentRequest.java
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
├── database/
│   └── studentdb_day03.sql, backfill.sql, verify.sql
├── postman/
│   └── Day-03-JPA-Advanced.postman_collection.json
├── screenshots/
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## MySQL setup and migration

Stop writers, back up studentdb, then inspect it in MySQL Workbench.

```sql
SHOW TABLES FROM studentdb;
SHOW CREATE TABLE studentdb.students;
SELECT COUNT(*) FROM studentdb.students;
```

1. The inspected local database already has all five tables and both foreign keys on students. **Skip studentdb_day03.sql on this database.** If starting from a Day-02-only InnoDB table with a signed BIGINT student_id and nullable VARCHAR(255) department, run database/studentdb_day03.sql once. MySQL commits DDL immediately. Stop and inspect any partial setup before continuing.
2. Run database/backfill.sql on studentdb for missing links. It trims names using the database collation, skips null and empty names, reuses departments and fills only null department_id values. It preserves the original department column. Compare counts before and after and review any mismatches. Run database/verify.sql to inspect joins.
3. Day-03 reads and writes the relationship. Day-02 reads and writes only the legacy text. Avoid concurrent edits. Repeat the backfill after new Day-02 inserts. Review changed names manually. For rollback, stop Day-03 and return to Day-02 with the extra columns intact. New Day-03 links do not populate the legacy text.
4. Hibernate validates the schema at startup. Stop any other service on port 8000.

### PowerShell Environment Variables

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
```

## Application Execution

```powershell
cd D:\WTN-FullStack-Practice\Day-03-JPA-Advanced
.\mvnw.cmd spring-boot:run
```

The server listens on `http://localhost:8000`.

Run the REST and persistence tests on isolated in-memory H2 in MySQL mode. No MySQL credentials are required.

```powershell
.\mvnw.cmd clean test
```

## REST API Endpoints

### Student APIs

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| GET | `/students` | Get all students | 200 |
| GET | `/students/{id}` | Get student by ID | 200 |
| POST | `/students` | Create student with optional address, existing department, and existing courses | 201 |
| PUT | `/students/{id}` | Update student (omitted relationships are preserved) | 200 |
| DELETE | `/students/{id}` | Delete student and owned address; preserves shared department and courses | 204 |
| GET | `/students/name/{name}` | Derived query: find by student name | 200 |
| GET | `/students/marks/{marks}` | Derived query: marks strictly greater than value | 200 |
| GET | `/students/department/{department}` | Derived query: `findByDepartment_DepartmentName` | 200 |
| GET | `/students/paginated?page=0&size=5` | Paginated students with metadata | 200 |
| GET | `/students/paginated?page=0&size=5&sortBy=marks&direction=desc` | Paginated and sorted students | 200 |
| GET | `/students/sorted?sortBy=studentName&direction=asc` | Sort students (`studentId`, `studentName`, `email`, `marks`) | 200 |
| GET | `/students/jpql/marks?minMarks=80` | JPQL query: `marks >= minMarks` | 200 |
| GET | `/students/jpql/department?department=Computer Science&minMarks=80` | JPQL query: department match and `marks > minMarks` | 200 |
| GET | `/students/jpql/course?courseName=Java` | JPQL `JOIN` with `DISTINCT`: students enrolled in course | 200 |

### Department APIs

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| POST | `/departments` | Create a department | 201 |
| GET | `/departments` | Get all departments | 200 |
| GET | `/departments/{id}` | Get department by ID | 200 |
| GET | `/departments/{id}/students` | List students in department | 200 |

### Course APIs

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| POST | `/courses` | Create a course | 201 |
| GET | `/courses` | Get all courses | 200 |
| GET | `/courses/{id}` | Get course by ID | 200 |
| GET | `/courses/{id}/students` | List students enrolled in course | 200 |

### Relationship APIs

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| GET | `/students/{id}/address` | Get student's address | 200 |
| GET | `/students/{id}/courses` | Get student's enrolled courses | 200 |
| POST | `/students/{studentId}/courses/{courseId}` | Enroll student in course (idempotent) | 200 |
| DELETE | `/students/{studentId}/courses/{courseId}` | Unenroll student from course | 200 |

Missing records return `404`. Invalid pagination/sorting parameters return `400`. Duplicate department/course names return `409`. Unmatched queries return `[]`.

## Sample JSON Requests and Responses

### POST `/departments`

```json
{
  "departmentName": "Computer Science"
}
```

### POST `/courses`

```json
{
  "courseName": "Java"
}
```

### POST `/students`

```json
{
  "studentName": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "marks": 92.5,
  "address": {
    "street": "12 MG Road",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560001"
  },
  "department": {
    "departmentId": 1
  },
  "courses": [
    { "courseId": 1 },
    { "courseId": 2 }
  ]
}
```

### Sample 201 Response

```json
{
  "studentId": 1,
  "studentName": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "marks": 92.5,
  "address": {
    "addressId": 1,
    "street": "12 MG Road",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560001"
  },
  "department": {
    "departmentId": 1,
    "departmentName": "Computer Science"
  },
  "courses": [
    { "courseId": 1, "courseName": "Java" },
    { "courseId": 2, "courseName": "Spring Boot" }
  ]
}
```

### GET `/students/paginated?page=0&size=5&sortBy=marks&direction=desc`

```json
{
  "content": [ ... ],
  "pageNumber": 0,
  "pageSize": 5,
  "totalElements": 5,
  "totalPages": 1,
  "first": true,
  "last": true
}
```

## Pagination and Sorting Concepts

- **`Pageable`**: Interface describing requested page index (0-based), page size, and sort criteria.
- **`PageRequest`**: Implementation of `Pageable` created using `PageRequest.of(page, size)` or `PageRequest.of(page, size, sort)`.
- **`Page<T>`**: Result wrapper containing the slice (`getContent()`) and metadata (`getNumber()`, `getSize()`, `getTotalElements()`, `getTotalPages()`).
- **`Sort`**: Defines ordering by one or more entity properties (`Sort.by("marks").descending()`).

Only allowlisted properties (`studentId`, `studentName`, `email`, `marks`) and directions (`asc`, `desc`) are accepted; invalid inputs return HTTP `400`.

## JPA Entity Relationships

- **Student ↔ Address (One-to-One)**: `Student` owns the foreign key `address_id` (unique). Each address belongs exclusively to one student.
- **Department ↔ Student (One-to-Many / Many-to-One)**: `Student` owns the foreign key `department_id`. Multiple students can reference the same department.
- **Student ↔ Course (Many-to-Many)**: Mapped through the `student_courses` join table containing `student_id` and `course_id`. A student can enroll in multiple courses and a course can have multiple students.

### Owning Side and `mappedBy`

- The **owning side** holds the foreign key (`@JoinColumn`) or join table (`@JoinTable`) and controls database updates for the relationship.
- The **inverse side** uses `mappedBy` to point to the owning entity's field (`Department.students` uses `mappedBy = "department"`, `Course.students` uses `mappedBy = "courses"`).
- `@JsonIgnore` is applied on the inverse collections to avoid infinite JSON recursion and proxy serialization issues.

### Cascade Behavior

- `Student.address` uses `cascade = CascadeType.ALL, orphanRemoval = true` because each address is exclusively owned by a single student (creating/updating/deleting the student manages its address).
- `Student.department` and `Student.courses` do **not** use `CascadeType.REMOVE` or `CascadeType.ALL` because departments and courses are shared records. Deleting a student detaches those relationships without deleting shared departments or courses.

## Database Relationship Diagram

```mermaid
erDiagram
    DEPARTMENTS ||--o{ STUDENTS : "has"
    ADDRESSES ||--o| STUDENTS : "assigned to"
    STUDENTS }o--o{ COURSES : "enrolled in (student_courses)"

    DEPARTMENTS {
        bigint department_id PK
        varchar department_name UK
    }
    ADDRESSES {
        bigint address_id PK
        varchar street
        varchar city
        varchar state
        varchar pincode
    }
    STUDENTS {
        bigint student_id PK
        varchar student_name
        varchar email
        double marks
        bigint address_id FK, UK
        bigint department_id FK
    }
    COURSES {
        bigint course_id PK
        varchar course_name UK
    }
    STUDENT_COURSES {
        bigint student_id FK
        bigint course_id FK
    }
```

## JPQL vs Native SQL

| Aspect | JPQL | Native SQL |
|---|---|---|
| Targets | Entity classes & Java fields (`Student`, `s.department.departmentName`) | Database tables & columns (`students`, `department_id`) |
| Portability | Database-independent (translated by Hibernate dialect) | Tied to specific SQL dialect (e.g., MySQL) |
| Joins | Navigates object mappings (`JOIN s.courses c`) | Explicitly joins tables and FKs (`INNER JOIN student_courses sc ...`) |

## Verified results and screenshots

On 25 December 2026, Newman 6.2.3 executed the [Postman collection](postman/Day-03-JPA-Advanced.postman_collection.json) against the Spring Boot application at `http://localhost:8000` using MySQL `studentdb`. The connected Postman MCP server saved the collection as **WTN Day 03 | Advanced JPA** in My Workspace. Newman ran the requests locally. Postman Desktop supplied the screenshots.

| Check | Observed result |
|---|---|
| Full collection | 39 requests, 72 assertions, zero failures |
| Positive cases | 30 responses with HTTP 200, 201 or 204 |
| Negative cases | Five 400, three 404 and one 409, all expected |
| Student lifecycle | Created a temporary student, updated marks to 65, deleted it and confirmed 404 |
| Queries | Second page, ascending names, descending marks, department, name and marks filters, and three JPQL queries passed |
| Existing students | Both original student API objects matched their pre-run values after execution |
| Maven | Three integration tests passed on isolated H2 |

The negative cases cover invalid page, size, sort field and direction, a blank course name, a duplicate department, missing department and course IDs, and the deleted temporary ID.

### Relationship evidence

The original Newman sample students are Anika-81584c06 (ID 4, marks 92) and Ravi-81584c06 (ID 5, marks 80). They have distinct address IDs 1 and 2. Both belong to WTN-81584c06 and take java-81584c06. Anika also takes sql-81584c06.

| Relationship | Verified GET request | Postman Desktop |
|---|---|---|
| One-to-one | `/students/4/address` returned address 1 in Pune | [Address](screenshots/01-student-address.jpg) |
| One-to-many | `/departments/4/students` returned both sample students | [Response](screenshots/03-department-students.jpg) and [names using Postman JSONPath](screenshots/04-department-roster.jpg) |
| Many-to-many | `/students/4/courses` returned courses 1 and 2. `/courses/1/students` returned both students | [Courses](screenshots/02-student-courses.jpg) |

### Run artifacts

- [Newman JUnit XML](postman/results/newman.xml) contains the original per-request test cases.
- [Newman console report](postman/results/newman.txt) lists methods, resolved URLs, status codes, timings and assertions.
- [JSON summary](postman/results/summary.json) extracts execution metadata and assertions from the Newman JSON export. Response bodies are omitted to keep existing student data private.

### Import and run the workspace export

1. Start Day-03 on port 8000 and stop other applications using that port. In Postman Desktop, select **Import ? Files** and choose [Day-03-JPA-Advanced.postman_collection.json](postman/Day-03-JPA-Advanced.postman_collection.json). If **WTN Day 03 | Advanced JPA** is already in My Workspace, open it directly to avoid a duplicate.
2. Select **No Environment** and check **Variables**. The collection supplies `baseUrl` as `http://localhost:8000`. No authentication tokens or database credentials belong in this file.
3. Choose **Run ? Functional ? Local**. Select all 39 requests in their original order, set one iteration and enable **Persist responses for a session**. Run from the first folder so the setup scripts supply the new IDs to later requests.
4. Check the 72 assertions. The last folder deliberately exercises 400, 404 and 409 responses. Open individual results to inspect their response bodies. A successful delete returns 204 with no body.

**Database effects.** Each full run adds two sample students with separate addresses, one department and two courses. The collection changes enrollment only for a newly created sample. It updates and deletes a separate temporary student. For read-only review, use the saved evidence or issue individual GETs with known IDs.

The single Collection v2.1 file was exported from the connected workspace. It passed the Postman v2.1 schema check and the Postman Collection SDK loaded all five folders and 39 requests. Request methods, URLs, headers, bodies, variables and scripts matched the collection used for the Newman reports.

To repeat from the Day-03 directory with Node.js and npm installed, use the following command. The output goes to target to preserve the original evidence.

```powershell
npx --yes newman@6.2.3 run postman/Day-03-JPA-Advanced.postman_collection.json -r cli,junit --reporter-junit-export target/repeat.xml
```

For a read-only review, send the individual GET requests in the relationship table with the localhost base URL. To reproduce the roster capture, apply `$[*].studentName` in the Postman response filter. Capture the request URL, HTTP status and response together. The illustrative examples earlier in this guide are separate from the recorded results.

## Screenshot index

[Postman Desktop Collection Runner summary](screenshots/collection-runner-summary.jpg) — 36 selected requests, 68 passing assertions, no failures. This separate evidence run excluded both DELETE operations and the dependent deleted-ID check. The original [Newman report](postman/results/newman.txt) covers all 39 requests and 72 assertions.

The table follows the exported collection order. GET screenshots use the original sample IDs, including the earlier deleted ID 6. The Desktop runner created sample students 7 and 8, department 5, courses 4 and 5 and temporary student 9. The second enrollment POST repeated an existing enrollment in this run. The original Newman run removed and restored the enrollment.

Some list screenshots use Postman's visible JSONPath filter to show names or marks. The pagination screenshot folds the content array to show page metadata. Long responses extend below the visible pane. Empty bodies on 404 lookups and 204 deletes are expected. HTTP codes in the table come from the full Newman report.

| # | Request | Method and path | HTTP | Desktop evidence |
|---|---|---|---:|---|
| 1 | Create department | `POST /departments` | 201 | [View](screenshots/run-01-department-create.jpg) |
| 2 | Create java | `POST /courses` | 201 | [View](screenshots/run-02-course-java-create.jpg) |
| 3 | Create sql | `POST /courses` | 201 | [View](screenshots/run-03-course-sql-create.jpg) |
| 4 | Create Anika | `POST /students` | 201 | [View](screenshots/run-04-student-anika-create.jpg) |
| 5 | Create Ravi | `POST /students` | 201 | [View](screenshots/run-05-student-ravi-create.jpg) |
| 6 | List departments | `GET /departments` | 200 | [View](screenshots/run-06-departments-list.jpg) |
| 7 | Find departments | `GET /departments/{{dept}}` | 200 | [View](screenshots/run-07-department-by-id.jpg) |
| 8 | List courses | `GET /courses` | 200 | [View](screenshots/run-08-courses-list.jpg) |
| 9 | Find courses | `GET /courses/{{java}}` | 200 | [View](screenshots/run-09-course-by-id.jpg) |
| 10 | List students | `GET /students` | 200 | [View](screenshots/run-10-students-list.jpg) |
| 11 | Find students | `GET /students/{{a}}` | 200 | [View](screenshots/run-11-student-by-id.jpg) |
| 12 | One address per student | `GET /students/{{a}}/address` | 200 | [View](screenshots/01-student-address.jpg) |
| 13 | Department has both students | `GET /departments/{{dept}}/students` | 200 | [View](screenshots/03-department-students.jpg) · [Roster](screenshots/04-department-roster.jpg) |
| 14 | Shared course roster | `GET /courses/{{java}}/students` | 200 | [View](screenshots/run-14-course-students.jpg) |
| 15 | Enroll in second course | `POST /students/{{a}}/courses/{{sql}}` | 200 | [View](screenshots/run-15-course-enroll.jpg) |
| 16 | Unenroll sample only | `DELETE /students/{{a}}/courses/{{sql}}` | 200 | No screenshot |
| 17 | Restore enrollment | `POST /students/{{a}}/courses/{{sql}}` | 200 | [View](screenshots/run-17-course-reenroll.jpg) |
| 18 | Both courses persisted | `GET /students/{{a}}/courses` | 200 | [View](screenshots/02-student-courses.jpg) |
| 19 | Second page | `GET /students/paginated?page=1&size=1&sortBy=marks&direction=desc` | 200 | [View](screenshots/run-19-pagination-page-two.jpg) |
| 20 | Name ascending | `GET /students/sorted?sortBy=studentName&direction=asc` | 200 | [View](screenshots/run-20-sort-student-name.jpg) |
| 21 | Marks descending | `GET /students/sorted?sortBy=marks&direction=desc` | 200 | [View](screenshots/run-21-sort-marks.jpg) |
| 22 | Department filter | `GET /students/department/WTN-{{run}}` | 200 | [View](screenshots/run-22-department-filter.jpg) |
| 23 | Exact name | `GET /students/name/Anika-{{run}}` | 200 | [View](screenshots/run-23-student-name-filter.jpg) |
| 24 | Greater than 80 | `GET /students/marks/80` | 200 | [View](screenshots/run-24-marks-filter.jpg) |
| 25 | JPQL inclusive marks | `GET /students/jpql/marks?minMarks=80` | 200 | [View](screenshots/run-25-jpql-minimum-marks.jpg) |
| 26 | JPQL strict department threshold | `GET /students/jpql/department?department=WTN-{{run}}&minMarks=80` | 200 | [View](screenshots/run-26-jpql-department.jpg) |
| 27 | JPQL course join | `GET /students/jpql/course?courseName=java-{{run}}` | 200 | [View](screenshots/run-27-jpql-course.jpg) |
| 28 | Create temporary student | `POST /students` | 201 | [View](screenshots/run-28-temporary-create.jpg) |
| 29 | Update temporary student | `PUT /students/{{tmp}}` | 200 | [View](screenshots/run-29-temporary-update.jpg) |
| 30 | Delete temporary student | `DELETE /students/{{tmp}}` | 204 | No screenshot |
| 31 | Deleted ID | `GET /students/{{tmp}}` | 404 | [View](screenshots/run-31-deleted-student-404.jpg) |
| 32 | Reject page=-1 | `GET /students/paginated?page=-1` | 400 | [View](screenshots/run-32-negative-page.jpg) |
| 33 | Reject size=0 | `GET /students/paginated?size=0` | 400 | [View](screenshots/run-33-zero-page-size.jpg) |
| 34 | Reject sortBy=invalid | `GET /students/paginated?sortBy=invalid` | 400 | [View](screenshots/run-34-invalid-sort-field.jpg) |
| 35 | Reject direction=bad | `GET /students/paginated?direction=bad` | 400 | [View](screenshots/run-35-invalid-direction.jpg) |
| 36 | Duplicate department | `POST /departments` | 409 | [View](screenshots/run-36-duplicate-department.jpg) |
| 37 | Blank course | `POST /courses` | 400 | [View](screenshots/run-37-blank-course.jpg) |
| 38 | Missing department | `GET /departments/-1` | 404 | [View](screenshots/run-38-unknown-department.jpg) |
| 39 | Missing course | `GET /courses/-1` | 404 | [View](screenshots/run-39-unknown-course.jpg) |
