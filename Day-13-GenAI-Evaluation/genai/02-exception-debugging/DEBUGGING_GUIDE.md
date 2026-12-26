# Debugging Guide — Spring Boot Microservices (Day-13)

## 1. Quick Triage Order

1. **Port conflict (`BindException` / port already in use)** → Check listener PID before touching configs.
2. **Database connection (`AuthException` / `CommunicationsException`)** → Verify MySQL `3306` is listening and `DB_USERNAME`/`DB_PASSWORD` are loaded in the *current* shell.
3. **Spring Boot bean/auto-config failure (`NoSuchBeanDefinitionException`)** → Verify Boot 4 modular starter (`spring-boot-starter-kafka`, etc.) via `mvn dependency:tree`.
4. **Gateway `500` / `503` (`AnnotatedConnectException`)** → Check Eureka dashboard (`http://localhost:8761/eureka/apps`), LoadBalancer cache TTL, and downstream readiness.
5. **Kafka producer failures / silent consumers** → Check port `9092`, topic `student-events` (`kafka-topics.bat --describe`), and consumer group lag (`kafka-consumer-groups.bat --describe`).

## 2. Diagnostic Commands (Windows PowerShell)

```powershell
# Check port listener + owning process command line
Get-NetTCPConnection -LocalPort 8080 -State Listen
Get-CimInstance Win32_Process -Filter "ProcessId = <PID>" | Select-Object ProcessId, Name, CommandLine

# Inspect Eureka registered apps
Invoke-RestMethod http://localhost:8761/eureka/apps

# Inspect Resilience4J circuit breaker state & events
Invoke-RestMethod http://localhost:8081/actuator/circuitbreakers
Invoke-RestMethod http://localhost:8081/actuator/circuitbreakerevents

# Inspect Kafka topic and consumer group lag
& D:\WTN-FullStack-Practice\Day-13-GenAI-Evaluation\kafka\scripts\verify-topic.ps1
& D:\WTN-FullStack-Practice\Day-13-GenAI-Evaluation\kafka\scripts\inspect-consumer-group.ps1

# Inspect Maven dependency tree (using cached Maven binary)
mvn dependency:tree -Dincludes=org.springframework.kafka,org.springframework.boot
```

## 3. Safe Remediation Checklist

- Never kill unknown host processes without owner approval; use `--server.port=18080` as a temporary runtime override.
- Never hardcode `DB_PASSWORD` in `application.properties`; read it from environment variables.
- Never drop/truncate tables to fix validation or schema drift; inspect `information_schema` first.
- Never rely on `GlobalExceptionHandler`'s catch-all `@ExceptionHandler(Exception.class)` to handle Spring MVC exceptions (`405`/`415`/`404`) — register explicit handlers!
