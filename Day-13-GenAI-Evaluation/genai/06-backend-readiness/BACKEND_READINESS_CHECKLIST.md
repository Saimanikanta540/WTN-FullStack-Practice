# Exercise 5 — Backend Mini-Project Readiness Checklist

Evaluates the current Student Management Microservices application (`Day-13-GenAI-Evaluation`) against Wipro Backend Mini-Project requirements to prepare **Day-14-Backend-Mini-Project**.

## Readiness Matrix

| Requirement | Status | Evidence / Notes | Action Needed for Day-14 |
|---|---|---|---|
| **Student Registration Service (`student-service:8081`)** | **Completed & Verified** | Full CRUD, Bean Validation, duplicate email check, after-commit Kafka event, Resilience4J CB, fixed `405`/`415`/`404` handlers, non-transactional remote Feign call | Consider DB `UNIQUE(email)` migration (`CR-05`) with approval |
| **Course Management Service (`course-service:8082`)** | **Completed & Verified** | Full CRUD, Bean Validation, unique DB constraints (`course_code`, `course_name`), aligned Eureka/LB refresh config, fixed `405`/`415`/`404` handlers | — |
| **Marks Management Service (`marks-service:8083`)** | **Completed & Verified** | Full CRUD, `0–100` validation + DB `CHECK`, `/student/{id}`, `/course/{id}`, OpenFeign `/marks/{id}/details`, Kafka consumer + `/marks/events/**`, uniform `EventNotFoundException`, extracted `executeRemoteCall` | Add DLT/manual ack only if requested for production hardening |
| **Eureka Discovery Server (`discovery-server:8761`)** | **Completed & Verified** | All 4 clients register & report `UP`; self-preservation disabled for local lab | — |
| **API Gateway (`api-gateway:8080`)** | **Completed (Partial Hardening)** | Dynamic `lb://` routes + `StripPrefix=1` for `/api/students/**`, `/api/courses/**`, `/api/marks/**` | Add Gateway `ErrorWebExceptionHandler` (`ConnectException -> 503`) + HTTP timeouts (`CR-11`); free port `8080` or document override |
| **Resilience4J Circuit Breaker** | **Completed & Verified** | `courseService` CB in `student-service` (`CLOSED -> OPEN -> HALF_OPEN -> CLOSED`), Actuator exposed | Optionally evaluate Gateway-level CB for direct `/api/courses/**` outages |
| **Apache Kafka Integration** | **Completed & Verified** | Native KRaft `4.2.2`, `student-events` (3P, RF 1), idempotent producer, consumer group `marks-service-group`, bounded in-memory dedup | Document outbox tradeoff (`CR-06`) & DLT (`CR-07`) as production roadmap |
| **MySQL Databases (`studentdb`, `coursedb`, `marksdb`)** | **Completed & Verified** | Active schemas separate per service; zero hardcoded passwords; `studentdb` legacy tables preserved untouched | Keep `DB_USERNAME`/`DB_PASSWORD` external; consider `DB_URL` override (`CR-10`) |
| **Swagger / OpenAPI Documentation** | **Missing in Microservices (Completed in Day-06 Monolith Only)** | `Day-06-OpenAPI-Swagger` uses `springdoc-openapi-starter-webmvc-ui:3.2.1` on the monolith; **none** of the Day-12/13 microservices integrate Springdoc yet | **Priority for Day-14:** Add `springdoc-openapi-starter-webmvc-ui:3.2.1` to `student-service`, `course-service`, and `marks-service` + optional WebFlux aggregation (`springdoc-openapi-starter-webflux-ui`) on `api-gateway` |
| **JUnit & Mockito Testing** | **Completed & Enhanced** | Unit, Mockito, `MockMvc`, CB, Kafka producer/consumer, and new Day-13 regression tests (`405`/`415`/`404`/boundaries) | Maintain 100% pass rate as Day-14 adds Swagger |
| **Postman Collection v2.1 Export** | **Completed** | Exported local Collection v2.1 JSONs (no credentials/tokens) | Sync into Postman workspace once Postman MCP plugin is connected |
| **GUI Screenshots** | **Pending / Blocked** | Folders created under `screenshots/`; no Windows GUI automation tool in session | Capture screenshots in Postman Desktop / MySQL Workbench / browser manually or with GUI tool |

## How to Consolidate Day-06 OpenAPI into Microservices (Day-14 Plan)
1. Reuse `org.springdoc:springdoc-openapi-starter-webmvc-ui:3.2.1` (proven compatible with Spring Boot `4.2.1` in `Day-06-OpenAPI-Swagger/pom.xml`) inside `student-service`, `course-service`, and `marks-service`.
2. Add `@OpenAPIDefinition` metadata + concise `@Operation` / `@ApiResponse` annotations on controllers (`200/201/204/400/404/405/409/415/503`).
3. Configure Gateway routes or `springdoc-openapi-starter-webflux-ui` on `api-gateway` to aggregate all three `/v3/api-docs` specs into a single Swagger UI dropdown without adding Spring MVC to WebFlux.
4. Keep Actuator endpoints separate from public Swagger routes unless explicitly desired.

## Overall Readiness Verdict
**Functionally Ready (~88% of Mini-Project scope):** All core microservices, Eureka, Gateway, OpenFeign, Resilience4J, Kafka, MySQL, and JUnit/Mockito layers are complete and improved in Day-13. The **one functional feature gap** before Day-14 sign-off is integrating **OpenAPI/Swagger** across the microservices (plus pending manual GUI screenshots & Postman workspace sync).
