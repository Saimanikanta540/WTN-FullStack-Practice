# Verified Fixes — Exception Debugging Summary

| # | Exception / Issue | Root Cause Verified? | Fix Applied | Verification Evidence |
|---|---|---|---|---|
| 1 | Day-10 Gateway `AnnotatedConnectException` → `HTTP 500` | Yes (stale Eureka lease + LB cache + unready port `8082` + no Gateway error handler) | Documented root cause; deferred Gateway `ErrorWebExceptionHandler` / CB to Day-14 | Day-10 `gateway-startup.log`, `eureka-startup.log`, `outage-test.txt` |
| 2 | Day-12 `No qualifying bean of type KafkaTemplate` | Yes (`spring-kafka` lacked Boot 4 modular auto-configuration) | Replaced with `org.springframework.boot:spring-boot-starter-kafka` in Day-12 & retained in Day-13 | Day-12 `student-8081.log`, `producer-evidence.txt`, `consumer-evidence.txt` |
| 3 | Port `8080` occupied by unrelated `java.exe` PID `8156` | Yes (`Get-NetTCPConnection -LocalPort 8080`) | Kept default `8080` in repo configs; documented `--server.port=18080` runtime override | Day-10/11/12 live verification + Day-13 port scan |
| 4 | Day-05 `AuthException` / ErrorCode `1045` (`root@localhost`) | Yes (mismatched/unloaded `DB_PASSWORD`) | Loaded `DB_PASSWORD` from Windows User env var without hardcoding | Day-13 read-only MySQL schema & SQL execution (MySQL `3306` accessible) |
| 5 | Day-12 Kafka broker unavailable (`reason=Failed to send`) | Yes (intentional broker outage + non-atomic after-commit publish) | Documented limitation & transactional outbox recommendation (deferred) | Day-12 `scenario-f-broker-outage.txt`, `producer-evidence.txt` |
| 6 | **New Day-13:** `GlobalExceptionHandler` turning `405`/`415`/`404` into `500` | Yes (found during Day-13 code review of copied Day-12 code) | Added explicit handlers for `HttpRequestMethodNotSupportedException`, `HttpMediaTypeNotSupportedException`, `NoResourceFoundException` + SLF4J `log.error` | Added `MockMvc` regression tests in all 3 services (see Maven status in README) |
