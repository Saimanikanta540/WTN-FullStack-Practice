# Day-22 Verified Backend API Contracts

All frontend requests pass through the Spring Cloud API Gateway using `VITE_API_BASE_URL`:
- Default port: `http://localhost:8080/api`
- Local runtime override (when port `8080` is occupied): `http://localhost:18080/api`

Gateway applies `StripPrefix=1` and routes via Eureka load balancing (`lb://<service-name>`).

## Student Service (`student-service`, port `8081`)

### Entity & Request Schema

**Persisted response (`Student`):**
```json
{
  "studentId": 1,
  "studentName": "Sai Manikanta",
  "department": "Computer Science",
  "email": "saimanikanta@example.com"
}
```
> Legacy records in `studentdb.students` may have `department: null`. The legacy DB `marks` column is intentionally unmapped in `Student.java`.

**Write request (`StudentRequest` — `POST`, `PUT`):**
```json
{
  "studentName": "Meera Krishnan",
  "department": "CSE",
  "email": "meera.krishnan@example.test"
}
```

| Field | Constraints |
|---|---|
| `studentName` | `@NotBlank`, `@Size(max = 255)` |
| `department` | `@NotBlank`, `@Size(max = 255)` |
| `email` | `@NotBlank`, `@Email`, `@Size(max = 255)`, case-insensitive unique |

Unsupported fields from earlier frontend exercises (`rollNumber`, `gender`, inline `marks`) are **not** sent to the backend.

### Endpoints (via Gateway `/api/students`)

| Method | Path | Success | Error Codes | Description |
|---|---|---|---|---|
| `GET` | `/api/students` | `200` array | `503` | All persisted students |
| `GET` | `/api/students/{id}` | `200` object | `400`, `404` | Single student by positive `Long` ID |
| `POST` | `/api/students` | `201` object | `400`, `409`, `415` | Create student; emits `StudentRegisteredEvent` after DB commit |
| `PUT` | `/api/students/{id}` | `200` object | `400`, `404`, `409`, `415` | Replace writable fields |
| `DELETE` | `/api/students/{id}` | `204` (empty body) | `400`, `404` | Delete student by ID |
| `GET` | `/api/students/name/{name}` | `200` array | `400` | Case-insensitive substring match |
| `GET` | `/api/students/department/{department}` | `200` array | `400` | Case-insensitive exact department match |
| `GET` | `/api/students/sorted?sortBy=&direction=` | `200` array | `400` | `sortBy`: `studentId`, `studentName`, `department`, `email`; `direction`: `asc`, `desc` |
| `GET` | `/api/students/paginated?page=0&size=5&sortBy=studentId&direction=asc` | `200` page object | `400` | Zero-based `page`, `size` 1–100; returns `content`, `pageNumber`, `pageSize`, `totalElements`, `totalPages`, `first`, `last` |
| `GET` | `/api/students/{studentId}/course/{courseId}` | `200` object | `404` | Protected Feign + Resilience4J lookup (`fallback: true`, `course: null` during outages) |

## Course Service (`course-service`, port `8082`)

| Method | Path | Success | Description |
|---|---|---|---|
| `GET` | `/api/courses` | `200` array | All persisted courses (`courseId`, `courseName`, `courseCode`, `description`) |
| `GET` | `/api/courses/{id}` | `200` object | Single course by ID |
| `POST` | `/api/courses` | `201` object | Create course (`courseName` ≤150 unique, `courseCode` ≤32 unique uppercase, `description` ≤500 optional) |
| `PUT` | `/api/courses/{id}` | `200` object | Update course |
| `DELETE` | `/api/courses/{id}` | `204` | Delete course |

## Marks Service (`marks-service`, port `8083`)

| Method | Path | Success | Description |
|---|---|---|---|
| `GET` | `/api/marks` | `200` array | All persisted marks (`marksId`, `studentId`, `courseId`, `marks` 0–100) |
| `GET` | `/api/marks/{id}` | `200` object | Single marks record |
| `GET` | `/api/marks/{id}/details` | `200` object | Aggregated `marksId`, `student`, `course`, `marks` via OpenFeign |
| `GET` | `/api/marks/student/{studentId}` | `200` array | Marks for one student |
| `GET` | `/api/marks/course/{courseId}` | `200` array | Marks for one course |
| `POST` | `/api/marks` | `201` object | Create marks (`studentId` positive, `courseId` positive, `marks` 0.0–100.0) |
| `PUT` | `/api/marks/{id}` | `200` object | Update marks |
| `DELETE` | `/api/marks/{id}` | `204` | Delete marks |
| `GET` | `/api/marks/events` | `200` array | In-memory Kafka `StudentRegisteredEvent` history (up to 200 entries) |

## Standard Error Response Format

Returned by `GlobalExceptionHandler` in all three business services:
```json
{
  "timestamp": "2026-12-28T09:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/students",
  "fieldErrors": {
    "email": "Enter a valid email address"
  }
}
```
Stack traces are suppressed (`server.error.include-stacktrace=never`).

## CORS Configuration (API Gateway)

Configured in `backend/api-gateway/src/main/resources/application.yml`:
- Allowed origins: `["http://localhost:4200", "http://localhost:5173"]` (no wildcard)
- Allowed methods: `[GET, POST, PUT, DELETE, OPTIONS]`
- Allowed headers: `[Content-Type, Accept]`
