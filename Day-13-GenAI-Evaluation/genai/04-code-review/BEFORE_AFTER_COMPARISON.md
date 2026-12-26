# Exercise 4 — Before & After Comparison

## 1. `CR-01` — `GlobalExceptionHandler` (all 3 services)
- **Before (Day-12):** `DELETE /students` → `500`, `POST /students` (`text/plain`) → `500`, `GET /unknown` → `500`; `handleUnexpected()` swallowed exceptions silently.
- **After (Day-13):** Explicit handlers return `405 Method Not Allowed`, `415 Unsupported Media Type`, and `404 Not Found`; `handleUnexpected(Exception ex, HttpServletRequest request)` logs `log.error(...)` server-side while returning generic `"Unexpected server error"`.

## 2. `CR-02` — Transaction Boundaries Around Remote Feign Calls
- **Before (Day-12):** `@Transactional(readOnly = true)` held JDBC connections across `CourseClient` / `StudentClient` network I/O (`StudentService.getStudentWithCourse`, `MarksService.getMarksDetails`), and `@Transactional` held write connections across two remote calls in `MarksService.{createMarks, updateMarks}`.
- **After (Day-13):** `@Transactional` removed from those methods; repository reads/writes run in short-lived transactions only, preventing HikariCP pool starvation during slow downstream responses.

## 3. `CR-03` — `MarksService` Remote Call Helper
- **Before (Day-12):** Two nearly identical 17-line `try/catch (FeignException...)` blocks in `fetchStudent` and `fetchCourse`.
- **After (Day-13):** One reusable generic `executeRemoteCall(serviceName, resourceName, id, supplier)` helper with identical external behavior and clearer readability.

## 4. `CR-04` — `MarksEventController` Error Consistency
- **Before (Day-12):** Unused import `MarksNotFoundException` + manual `LinkedHashMap` for `404` response.
- **After (Day-13):** Cleanly throws `EventNotFoundException(eventId)` → handled by `GlobalExceptionHandler` using `request.getRequestURI()` and identical error schema to all other endpoints.

## 5. `CR-09` — `course-service/src/main/resources/application.properties`
- **Before (Day-12):** Missing `eureka.client.registry-fetch-interval-seconds=5` and `spring.cloud.loadbalancer.cache.ttl=2s`.
- **After (Day-13):** Matches `student-service`, `marks-service`, and `api-gateway` for consistent discovery/cache behavior.
