# Exercise 1 — AI Prompts for REST API Test Case Generation

**AI Tool Used:** Antigravity / Codex-style in-session AI assistant (no external LLM API integrated into the application).  
**Model Input Constraint:** No database passwords, tokens, or real student PII were submitted. Only source contracts (controllers, DTOs, services, exception handlers, and config) were inspected.

## Prompt 1 — Full API Contract Extraction & Test Case Generation

> Analyze the Day-12 Student Management Microservices source code (`StudentController`, `StudentRequest`, `StudentService`, `CourseServiceGateway`, `CourseController`, `CourseRequest`, `CourseService`, `MarksController`, `MarksRequest`, `MarksService`, `MarksEventController`, `GlobalExceptionHandler`, and `api-gateway/src/main/resources/application.yml`). Generate comprehensive positive, boundary, validation, negative, and cross-service integration REST API test cases. For every test case, include ID, module, scenario, HTTP method, endpoint, preconditions, request payload, expected HTTP status, and expected response based strictly on the actual implementation. Do not invent endpoints or assume status codes without checking `GlobalExceptionHandler`.

## Prompt 2 — Edge-Case & Framework Exception Validation

> Review `GlobalExceptionHandler` across `student-service`, `course-service`, and `marks-service` for how the API behaves on malformed JSON, unsupported HTTP methods (`DELETE /students`), unsupported `Content-Type` (`text/plain`), invalid path parameter types (`GET /students/abc`), and unknown routes (`GET /unknown`). Flag any mismatch between standard REST expectations (`405`/`415`/`404`) and actual handler code.

## AI Output Highlights That Required Human/Automated Verification

1. **Detected mismatch (validated!):** Initial AI expectations predicted `405 Method Not Allowed`, `415 Unsupported Media Type`, and `404 Not Found` on unknown paths — but inspecting the copied Day-12 `GlobalExceptionHandler.java` showed its catch-all `@ExceptionHandler(Exception.class)` intercepted those Spring MVC exceptions and returned **`500 Internal Server Error`**. Fixed in Day-13 (`CR-01`) and verified via `MockMvc`!
2. **Excluded non-applicable case:** `PATCH /students/{id}/marks` existed in Day-05/06 monoliths, **not** in the Day-12/13 `student-service` microservice (`StudentController` only exposes `GET/POST/PUT/DELETE /students` and `GET /students/{studentId}/course/{courseId}`). Excluded after inspecting actual controller routes.
3. **Excluded non-existent email check on `MarksRequest` / `CourseRequest`:** Only `StudentRequest` has `@Email`; `MarksRequest` enforces `@Positive` on IDs and `0.0–100.0` on `marks`.
