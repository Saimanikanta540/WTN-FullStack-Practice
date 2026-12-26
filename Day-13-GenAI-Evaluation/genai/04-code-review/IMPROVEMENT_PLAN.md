# Exercise 4 — Improvement Plan (Implemented vs. Deferred)

| ID | Change | Scope | Risk | Decision | Target |
|---|---|---|---|---|---|
| CR-01 | Add `405`/`415`/`404` handlers + `log.error` in `GlobalExceptionHandler` (3 services) | Small | Low | **Implemented** | Day-13 |
| CR-02 | Remove `@Transactional` wrapping remote OpenFeign calls (`StudentService`, `MarksService`) | Small | Low | **Implemented** | Day-13 |
| CR-03 | Extract `executeRemoteCall` helper in `MarksService` | Small | Low | **Implemented** | Day-13 |
| CR-04 | Replace inline 404 map & unused import in `MarksEventController` with `EventNotFoundException` | Small | Low | **Implemented** | Day-13 |
| CR-09 | Align Eureka fetch interval & LB cache TTL in `course-service/application.properties` | Tiny | Very Low | **Implemented** | Day-13 |
| CR-05 | Add `UNIQUE` constraint on `studentdb.students.email` | Schema | Medium | **Deferred** (needs approval) | Day-14+ |
| CR-06 | Transactional outbox for MySQL + Kafka atomicity | Arch | High | **Deferred** | Production |
| CR-07 | Kafka DLT + manual acknowledgment | Arch | Medium | **Deferred** | Production |
| CR-08 | Integrate `springdoc-openapi` across microservices | Medium | Low | **Deferred** | Day-14 |
| CR-10 | Inject `ObjectMapper` + `${DB_URL}`/`${EUREKA_SERVER_URL}` env overrides | Small | Low | **Deferred** | Day-14 |
| CR-11 | Gateway `ErrorWebExceptionHandler` (`ConnectException -> 503`) + timeouts | Small | Low | **Deferred** | Day-14 |
