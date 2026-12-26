# Exercise 2 — AI Prompts for Spring Boot Exception Debugging

**AI Tool Used:** Antigravity / Codex-style in-session AI assistant.  
**Data Hygiene:** Only sanitized logs from Day-10, Day-11, and Day-12 were analyzed; no database passwords, tokens, or real student PII were included.

## Prompt 1 — Day-10 Gateway `AnnotatedConnectException`
> Analyze the genuine log line `io.netty.channel.AbstractChannel$AnnotatedConnectException: Connection refused: getsockopt: /172.30.208.1:8082` logged by `AbstractErrorWebExceptionHandler` during the Day-10 Course Service outage alongside `eureka-startup.log` (`Evicting 1 items ... 22:12:42.652`). Explain why the Gateway returned HTTP 500, how stale Eureka registration and LoadBalancer caching contributed, how to reproduce safely, why a Student Service circuit breaker does not protect direct `/api/courses` calls, and how to harden Gateway handling.

## Prompt 2 — Day-12 Kafka Auto-Configuration Failure
> In Day-12, `student-service` failed startup with `No qualifying bean of type KafkaTemplate` and `marks-service` never registered `marks-service-group` when `org.springframework.kafka:spring-kafka` was declared directly under Spring Boot `4.2.1`. Explain Spring Boot 4's modular starter auto-configuration, why `spring-boot-starter-kafka` fixed it, and how to inspect the Maven dependency tree to verify.

## Prompt 3 — Port 8080 Conflict
> Port `8080` was occupied by pre-existing `java.exe` PID `8156`. Explain why binding fails, safe inspection commands (`Get-NetTCPConnection`, `Get-CimInstance`), why unrelated processes must not be killed without approval, and how to use `--server.port=18080` cleanly.

## Prompt 4 — Database Connection Access Denied
> Explain `org.hibernate.exception.AuthException: Unable to obtain isolated JDBC connection [Access denied for user 'root'@'localhost' (using password: YES)]` (observed earlier when bringing up Day-05 before `DB_PASSWORD` was configured), covering credentials, MySQL availability, JDBC URL, env vars, permissions, and safe debugging steps.

## Prompt 5 — Day-12 Kafka Broker Unavailable
> Analyze the real Day-12 producer outage logs (`Connection to node 1 (localhost/127.0.0.1:9092) could not be established` and `[KAFKA PRODUCER FAILED] eventId=0bf2bb86-... studentId=28 ... reason=Failed to send`). Explain why `POST /api/students` returned HTTP 201 while Kafka failed, why failed events are not auto-replayed, and how a transactional outbox solves this limitation.
