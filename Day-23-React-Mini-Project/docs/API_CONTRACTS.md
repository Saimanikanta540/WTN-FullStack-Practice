# EduManage (Day 23) — Verified Backend API Contracts

All main frontend requests pass through the Spring Cloud API Gateway using `VITE_API_BASE_URL`:
- Default: `http://localhost:8080/api`
- Verification host override (port `8080` occupied): `http://localhost:18080/api`

Gateway routes apply `StripPrefix=1` and resolve microservices via Eureka (`lb://<service-name>`).

## Student Service (`student-service`, port `8081`)

Persisted entity (`studentdb.students`): `studentId` (generated `Long`), `studentName`, `department` (nullable on legacy rows), `email`. Inline `marks`, `rollNumber`, and `gender` are **not** part of this model.

Write payload (`POST` / `PUT` — `StudentRequest`):
```json
{
  "studentName": "Ananya Iyer",
  "department": "CSE",
  "email": "ananya.iyer@example.test"
}
```

| Method | Path | Success | Errors | Notes |
|---|---|---|---|---|
| `GET` | `/api/students` | `200` array | `503` | All persisted students |
| `GET` | `/api/students/{id}` | `200` object | `400`, `404` | Single student by positive ID |
| `POST` | `/api/students` | `201` object | `400`, `409`, `415` | Publishes `StudentRegisteredEvent` after DB commit |
| `PUT` | `/api/students/{id}` | `200` object | `400`, `404`, `409`, `415` | Replace writable fields |
| `DELETE` | `/api/students/{id}` | `204` empty | `400`, `404` | No JSON body returned |
| `GET` | `/api/students/name/{name}` | `200` array | `400` | Case-insensitive substring search |
| `GET` | `/api/students/department/{department}` | `200` array | `400` | Case-insensitive exact match |
| `GET` | `/api/students/sorted?sortBy=&direction=` | `200` array | `400` | `studentId`, `studentName`, `department`, `email` |
| `GET` | `/api/students/paginated?page=0&size=5&sortBy=studentId&direction=asc` | `200` page | `400` | Returns `content`, `pageNumber`, `pageSize`, `totalElements`, `totalPages`, `first`, `last` |
| `GET` | `/api/students/{studentId}/course/{courseId}` | `200` object | `404` | Feign + Resilience4J circuit breaker (`fallback: true` on outage) |

## Course Service (`course-service`, port `8082`)

| Method | Path | Success | Notes |
|---|---|---|---|
| `GET` | `/api/courses` | `200` array | `courseId`, `courseName` (≤150 unique), `courseCode` (≤32 unique uppercase), `description` (≤500) |
| `GET` | `/api/courses/{id}` | `200` object | Single course |

## Marks Service (`marks-service`, port `8083`)

| Method | Path | Success | Notes |
|---|---|---|---|
| `GET` | `/api/marks` | `200` array | `marksId`, `studentId`, `courseId`, `marks` (0.0–100.0) |
| `GET` | `/api/marks/student/{studentId}` | `200` array | Marks for one student |
| `GET` | `/api/marks/{id}/details` | `200` object | Aggregated student + course + marks via OpenFeign |
| `POST` | `/api/marks` | `201` object | Validates positive IDs and marks range `0..100` |
| `GET` | `/api/marks/events` | `200` array | In-memory Kafka `StudentRegisteredEvent` history |

## Standard Error Format (`GlobalExceptionHandler`)

```json
{
  "timestamp": "2026-12-28T09:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/students",
  "fieldErrors": { "email": "Enter a valid email address" }
}
```
Stack traces are suppressed (`server.error.include-stacktrace=never`). Restricted CORS in API Gateway allows `http://localhost:4200` and `http://localhost:5173` only.
