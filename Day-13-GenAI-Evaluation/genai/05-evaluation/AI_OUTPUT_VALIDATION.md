# AI Output Validation Log

Classifies AI-generated suggestions encountered during Day-13 into **Correct**, **Partially Correct**, **Incorrect / Excluded**, **Accepted**, **Implemented**, **Rejected**, and **Deferred**.

| Area | AI Suggestion | Classification | Decision | Reason / Evidence |
|---|---|---|---|---|
| API Tests | Include `TC-STU-01–12`, `TC-CRS-01–10`, `TC-MRK-01–15`, `TC-INT-01–07`, `TC-NEG-01–06` | **Correct** (3 caught real Day-12 bug) | **Accepted & Executed** | All 50 applicable; `405`/`415`/`404` caught Day-12 `GlobalExceptionHandler` bug |
| API Tests | Test `PATCH /students/{id}/marks` (from earlier monolith pattern) | **Incorrect for Day-12/13** | **Rejected** | `StudentController` does not expose `PATCH` in microservices |
| Exception Debug | Day-10 `500` caused by stale Eureka lease + LB cache + unready port `8082` + no Gateway error handler | **Correct** | **Accepted** | Confirmed by `gateway-startup.log` (`22:12:34`) vs `eureka-startup.log` eviction (`22:12:42`) |
| Exception Debug | Day-12 `KafkaTemplate` bean error caused by missing Boot 4 starter | **Correct** | **Accepted (already fixed)** | `spring-boot-starter-kafka` resolved bean creation & consumer registration |
| SQL | 22 queries (`Q01`, `Q03–Q16`, `Q18–Q24`) | **Correct** | **Accepted & Verified** | Matched actual schema & returned expected results on MySQL `8.0` |
| SQL | `Q02` filtering `WHERE department = 'CSE'` | **Partially Correct** | **Corrected** | Valid SQL, but real `studentdb.students` rows use `'Computer Science'` → updated in `VERIFIED_QUERIES.sql` |
| SQL | `Q17` largest department via `ORDER BY COUNT(*) DESC LIMIT 1` | **Partially Correct** | **Corrected** | Drops tie between `'Computer Science'` (1) and `'Electronics'` (1) → replaced with `HAVING COUNT(*) = MAX(...)` |
| SQL | Using column `score` on `marksdb.marks` (legacy schema bleed) | **Incorrect** | **Rejected** | Active `marksdb.marks` uses `marks`; only legacy `studentdb.marks` uses `score` |
| Code Review | `CR-01` (`405`/`415`/`404` + `log.error`), `CR-02` (remove `@Transactional` around Feign), `CR-03` (`executeRemoteCall`), `CR-04` (`EventNotFoundException`), `CR-09` (`course-service` Eureka/LB config) | **Correct** | **Accepted & Implemented** | Verified via diff + 28/28 Maven + 45/45 Newman |
| Code Review | `CR-05` (`UNIQUE(email)`), `CR-06` (outbox), `CR-07` (DLT), `CR-08` (Springdoc), `CR-10` (env URLs / `ObjectMapper`), `CR-11` (Gateway `ErrorWebExceptionHandler`) | **Correct (needs scope/approval)** | **Deferred** | Preserves Day-13 stability & avoids unapproved schema/infra changes; tracked for Day-14 |
| Evaluation | Attempting Maven tests with default heap on low-RAM host | **Needs Context** | **Adapted** | Used `-DforkCount=0` + compact heap after diagnosing host virtual memory limit (`DOS error 1455`) |
