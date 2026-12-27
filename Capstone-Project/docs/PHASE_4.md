# Phase 4 backend runbook

## Local setup

Use Java 21, the Maven wrapper, Docker Desktop and local MySQL 8. Follow [Phase 2](PHASE_2.md) and [Phase 3](PHASE_3.md) for keys, admin bootstrap and upload storage. Use the steps below for the current build. Start the broker before producers.

1. Create only the missing schemas below with utf8mb4 and utf8mb4_0900_ai_ci. Each service uses its own production schema and a separate schema with the suffix `_test`. Flyway owns V1 and Hibernate validates at startup. Keep the existing Auth, User and Property databases.

| New schema | V1 tables | Port |
| --- | --- | --- |
| estate_enquiry_db | enquiries, event_outbox | 8085 |
| estate_visit_db | site_visits, event_outbox | 8086 |
| estate_notification_db | notifications | 8087 |

2. Use [the environment template](../.env.example) privately. Supply each service its own ESTATE_<SERVICE>_DB_USER and ESTATE_<SERVICE>_DB_PASSWORD. Give Maven the test settings for all services. Each new application needs the public key path, issuer and audience. Generate independent random secrets of at least 32 characters for ESTATE_ENQUIRY_SERVICE_CREDENTIAL, ESTATE_VISIT_SERVICE_CREDENTIAL and ESTATE_NOTIFICATION_SERVICE_CREDENTIAL. Give each caller its own credential. Auth verifies all three and Property verifies Enquiry and Visit. Only Auth gets the private key.
3. From Capstone-Project in PowerShell check port 9092 is free. Start the isolated broker and provision topics explicitly.

```powershell
docker compose up -d --wait kafka
foreach ($name in 'property','enquiry','visit') {
    foreach ($suffix in '','.dlt') {
        docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic "estate.$name.v1$suffix" --partitions 1 --replication-factor 1
    }
}
docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
Set-Location backend
.\mvnw.cmd -B -ntp clean verify
```

4. In separate configured terminals under backend run `java -Xmx160m -XX:TieredStopAtLevel=1 -XX:ActiveProcessorCount=2 -jar <module>/target/<module>-1.0.jar` for discovery-server, auth-service, user-service, notification-service, property-service, search-service, enquiry-service, visit-service and api-gateway. Check eight UP registrations at http://127.0.0.1:8761. Swagger UI uses http://127.0.0.1:8085/swagger-ui/index.html for Enquiry, [8086 for Visit](http://127.0.0.1:8086/swagger-ui/index.html) and [8087 for Notification](http://127.0.0.1:8087/swagger-ui/index.html). Inspect /v3/api-docs on each service port from 8081 through 8087. Use Gateway 8540 for the [collection](../postman/README.md).
5. Stop only the JARs launched for this run. From Capstone-Project run `docker compose stop kafka` if you started it. Preserve the volume and database rows.

## Workflow and verification

Follow the [REST contracts](API_CONTRACTS.md). Auth verifies enabled accounts on participant operations. JWT subjects identify customers and Property supplies the assigned agent. Enquiries accept one reply before customer closure. The customer can also close an unanswered enquiry. Visits start on future half hours in Asia/Kolkata. A generated nullable confirmed_start and a unique agent/slot key protect concurrent confirmation across listings. Customer cancellation releases the reservation. Completion requires the entire half hour to have elapsed. WorkflowTest uses an elapsed fixture in the isolated test database. The live demonstration needs a separate genuinely elapsed appointment. The dashboard continues to use account and listing statistics.

Each producer has one scheduled publisher. It polls up to ten due events and waits for broker acknowledgement before marking SENT. A duplicate after a crash is safe because the recipient inbox enforces event ID uniqueness. See [routing and retries](KAFKA_EVENTS.md). Inbox reads filter by recipient. Marking one item read locks the row and preserves its first read time.

Before starting Property record the IDs and states of historical events. Compare SENT timestamps and IDs with inbox rows using separate read-only queries in the owning schemas. Replay one safe envelope with its original ID. Verify exactly one inbox row for that ID. Stop the ESTATE broker, create an enquiry, inspect PENDING attempts, restart promptly and verify both SENT and the recipient row. Inspect FAILED rows before manual replay. Send a disposable malformed record and check its topic's .dlt offset and source metadata. Preserve only sanitized evidence.

## Local verification, 27 December 2026

The unfiltered Maven reactor packaged all nine applications. All 45 Surefire tests passed, including MySQL rollback, duplicate delivery and simultaneous appointment confirmations. Flyway V1 succeeded in all twelve live and test schemas and all six JPA services started with validation enabled. Eureka reported eight UP clients. All seven Swagger UIs returned 200. Public OpenAPI documents declared bearer authentication and contained no internal operations.

On the first cold run registration returned 202 for pending profile provisioning. Login recovered. Allow time for discovery to converge and verify Auth and User are ready before the demonstration. The second run used fresh test accounts and the unchanged full collection. The Vijayawada 2BHK flow covered the image, approval, search, enquiry, reply, visit confirmation and unread count. The final run passed all 124 assertions in 89 executions including six polls. Search returned 503 during the Property outage and 200 after the breaker transitioned from OPEN through HALF_OPEN to CLOSED. The live race used separate records. One confirmation succeeded and the other returned 409. A disabled customer received 403 when creating an enquiry.

The eight original property events were PENDING before launch. Each reached SENT and one matching inbox row. Replaying a property approval left one row. A malformed record on estate.property.v1 at partition 0 offset 9 was recovered on estate.property.v1.dlt. While Kafka was offline, enquiry 3 returned 201 and its outbox entry stayed PENDING. After three failed attempts the publisher received an acknowledgment and one matching inbox row appeared. All 45 live outbox IDs matched the recipient, type and entity stored in the inbox. Delivery remains at least once. The consumer stores one row per event ID.

See [sanitized evidence](../postman/phase-4-results.txt) for the request log, failure and recovery details and event reconciliation. Desktop import, screenshots and a real elapsed visit remain manual. No frontend work is included.
