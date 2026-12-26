# Exercise 4 — AI Prompts for Spring Boot Code Review

**AI Tool Used:** Antigravity / Codex-style in-session AI assistant.

## Prompt 1 — Full Multi-Service Backend Review
> Review the copied Day-12 source files for `student-service`, `course-service`, `marks-service`, and `api-gateway` (`StudentController`, `StudentService`, `CourseServiceGateway`, `StudentEventProducer`, `CourseController`, `CourseService`, `MarksController`, `MarksService`, `StudentEventConsumer`, `EventHistoryStore`, `MarksEventController`, all `GlobalExceptionHandler` classes, and `application.properties`/`application.yml`). Evaluate readability, separation of concerns, SOLID principles, transaction boundaries, exception handling, validation, security/PII logging, thread safety, performance, Kafka reliability, configuration management, and microservice boundaries. Report **only verified findings with exact file paths and line numbers**. Do not invent issues.

## Prompt 2 — Prioritized Minimal Fixes
> From the verified findings, select only minimal, high-value, zero-schema-change fixes safe to implement inside `Day-13-GenAI-Evaluation` without altering API contracts or introducing new infrastructure (no outbox, no DLT, no Springdoc yet). Explain what should be implemented now vs. deferred to Day-14 with approval.
