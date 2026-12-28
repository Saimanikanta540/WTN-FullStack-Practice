# Day 31 — Verified Backend API Contract

## Selected Backend Project
- **Project path:** `Day-04-Exception-Handling` (reused **unmodified**; no microservices, Eureka, Gateway, or Kafka required)
- **Framework:** Spring Boot `4.2.1`, Java `21`, Spring Data JPA, Jakarta Bean Validation, MySQL Connector/J
- **Base URL (direct):** `http://localhost:8000`
- **Base URL (via Angular dev proxy `proxy.conf.json`):** `/api` → forwarded to `http://localhost:8000` (`pathRewrite: { "^/api": "" }`)
- **Database:** MySQL `8.0`, schema **`studentdb`** (`jdbc:mysql://localhost:3306/studentdb`), table **`students`** + **`departments`**
- **Schema strategy:** `spring.jpa.hibernate.ddl-auto=validate` (non-destructive)
- **Auth:** None configured on Day-04 standalone backend
- **Error disclosure:** `server.error.include-stacktrace=never`, `include-message=never`, `include-binding-errors=never`

## Why Day-04 Was Selected
1. Standalone single Spring Boot app on port `8000` (port free; avoids launching 5 microservices).
2. Connects to the existing `studentdb` database with `ddl-auto=validate` (preserves all existing records).
3. Uses a `StudentRequest` DTO with `@Valid` annotations and a `GlobalExceptionHandler` returning structured JSON for `400`, `404`, `409`, and `500`.
4. Exposes full CRUD on `/students` plus `GET /departments` for linking real database departments.

## ID Generation Strategy
- `students.student_id`: `BIGINT PRIMARY KEY AUTO_INCREMENT` (`@GeneratedValue(strategy = GenerationType.IDENTITY)`).
- Never send `studentId` in `POST /students` request bodies; backend assigns and returns the generated ID.

## Student Response Schema (`StudentDto`)
```json
{
  "studentId": 1,
  "studentName": "Sai Manikanta",
  "email": "saimanikanta@example.com",
  "marks": 85.5,
  "department": {
    "departmentId": 1,
    "departmentName": "Computer Science"
  },
  "address": null,
  "courses": []
}
```
> Note: `students` does **not** have `active`, `enrollmentDate`, or `courseFee` columns. The Day-31 active UI hides those fields and displays `Unassigned` whenever `department` is `null`.

## Request Schemas (`CreateStudentRequest` / `UpdateStudentRequest`)
```json
{
  "studentName": "Kavya Nair",
  "email": "kavya.day31@example.com",
  "marks": 89.5,
  "department": {
    "departmentId": 1
  }
}
```
- **Required fields:**
  - `studentName` (`@NotBlank` — non-empty string)
  - `email` (`@NotBlank`, `@Email`, case-insensitive unique across students)
  - `marks` (`@NotNull`, `@DecimalMin("0.0")`, `@DecimalMax("100.0")`)
- **Optional fields:**
  - `department` (`null` or `{ "departmentId": <existing Long ID> }` — omitting `department` leaves existing department unchanged on `PUT`)
  - `address` (omitted by Day-31 frontend so existing addresses are preserved)
  - `courses` (omitted by Day-31 frontend so existing enrollments are preserved)

## REST Endpoints

| Method | Endpoint | Operation | Success Status | Error Statuses |
|---|---|---|---|---|
| `GET` | `/students` | Retrieve all students | `200 OK` (`StudentDto[]`) | `500` |
| `GET` | `/students/{id}` | Retrieve one student by ID | `200 OK` (`StudentDto`) | `400` (bad type), `404` |
| `POST` | `/students` | Create student (server-generated ID) | `201 Created` (`StudentDto`) | `400` (validation/bad dept), `404` (missing dept), `409` (duplicate email) |
| `PUT` | `/students/{id}` | Update existing student | `200 OK` (`StudentDto`) | `400`, `404`, `409` |
| `DELETE` | `/students/{id}` | Delete student by ID (detaches courses/dept safely) | `204 No Content` | `400`, `404` |
| `GET` | `/departments` | Retrieve all existing departments | `200 OK` (`DepartmentDto[]`) | `500` |

## Error Response Structure (`GlobalExceptionHandler`)
```json
{
  "timestamp": "2026-12-28T20:00:00.000Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/students",
  "fieldErrors": {
    "email": "Enter a valid email address",
    "marks": "Marks must be at most 100"
  }
}
```
- `404 Not Found`: `{ status: 404, error: "Not Found", message: "Student not found with id: 999", path: "/students/999" }`
- `409 Conflict`: `{ status: 409, error: "Conflict", message: "Student email already exists", path: "/students" }` (duplicate email check is case-insensitive)
- `500 Internal Server Error`: `{ status: 500, error: "Internal Server Error", message: "Unexpected server error", path: "..." }`

## CORS & Development Proxy Notes
- `Day-04-Exception-Handling` does not define wildcard CORS headers and is reused **unmodified**.
- During local Angular development, `proxy.conf.json` forwards `/api/*` on `http://localhost:4200` to `http://localhost:8000/*` as a same-origin proxy.
- For production deployments, serve the Angular bundle behind a reverse proxy (or add narrowly scoped origin-restricted CORS on the backend).
