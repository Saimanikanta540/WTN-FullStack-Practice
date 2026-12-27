# Kafka notification contract

Phase 3 implements transactional insertion of the two property events. Phase 4 adds scheduled publishers and a persistent inbox consumer. [Compose](../compose.yaml) defines one local Apache Kafka 4.4.0 KRaft broker and controller, project `estate`, with its own volume. Only `127.0.0.1:9092` is published. Keep the cluster ID stable across restarts. Plaintext and replication factor one are for isolated local development. No broker, volume or topic was created during Phase 1.

## Routing

NotificationService consumes all three topics as group `estate.notification.inbox.v1`. Publish one event per intended recipient. Use the entity ID as the record key. Create the topics and each matching `.dlt` dead-letter topic explicitly during setup because broker auto-creation is disabled. Start with one partition per topic and replication factor one. Never point these clients at MOTOR.

| Topic and producer | Event type | Entity and recipient | Payload |
| --- | --- | --- | --- |
| `estate.property.v1` · PropertyService | PropertyApproved | Property → owning agent | `{status:"AVAILABLE"}` |
| `estate.property.v1` · PropertyService | PropertyRejected | Property → owning agent | `{status:"REJECTED"}` |
| `estate.enquiry.v1` · EnquiryService | EnquiryCreated | Enquiry → listing agent | `{propertyId}` |
| `estate.enquiry.v1` · EnquiryService | EnquiryResponded | Enquiry → customer | `{propertyId}` |
| `estate.visit.v1` · VisitService | VisitRequested | Visit → listing agent | `{propertyId,startsAt}` |
| `estate.visit.v1` · VisitService | VisitConfirmed | Visit → customer | `{propertyId,startsAt}` |
| `estate.visit.v1` · VisitService | VisitRejected | Visit → customer | `{propertyId,startsAt}` |
| `estate.visit.v1` · VisitService | VisitCancelled | Visit → listing agent | `{propertyId,startsAt}` |
| `estate.visit.v1` · VisitService | VisitCompleted | Visit → customer | `{propertyId,startsAt}` |

## Envelope

Use UTF-8 JSON. Require a UUID `eventId` stable across retries, a listed `eventType`, integer `schemaVersion`, UTC `timestamp` at the business change, positive `entityId` and `recipientUserId`, and the type-specific `payload`. This is an illustrative message, independent of any test run.

```json
{
  "eventId": "eb85a001-50cc-4133-815e-d72765c85887",
  "eventType": "VisitConfirmed",
  "schemaVersion": 1,
  "timestamp": "2026-12-27T04:10:00Z",
  "entityId": 42,
  "recipientUserId": 18,
  "payload": {
    "propertyId": 7,
    "startsAt": "2026-12-28T05:00:00Z"
  }
}
```

Build notification text from event type and IDs. Open protected REST details for the latest state. Exclude names, contact details, free-text enquiries, exact addresses, files, credentials and JWTs. Allow additive optional fields in v1. Use a new contract version for breaking changes.

## Delivery and recovery

1. Save the business change and [local outbox](DATABASE_DESIGN.md) row in one transaction. A single publisher per producer polls PENDING rows, sends with bounded delivery timeout and marks SENT only on broker acknowledgment. After the first failed attempt, retry after 1, 5 and 30 seconds. Mark exhausted rows FAILED and surface the event ID for operator review and replay.
2. Validate topic, type, version and fields. In one MySQL transaction insert the inbox row with a unique `event_id`. A matching duplicate is a no-op. Treat reuse with a different recipient or entity as invalid. Acknowledge the record only after the insert or confirmed duplicate. A crash can cause redelivery. This is **at-least-once delivery with deduplication**.
3. Retry transient consumer failures at most three times after the initial attempt, with 1, 2 and 4 second delays. Send malformed, unsupported or exhausted records to the source topic plus `.dlt`. Keep numeric entity keys, source topic, partition, offset and sanitized reason. Retrieve originals from the source or producer outbox. Never copy untrusted bodies into the dead-letter topic. Exclude exception stacks and sensitive headers. If dead-letter publication fails, stop consumption without committing the failed offset and alert the operator.
4. Inspect the failure, correct its cause and replay only the affected record to its original topic with the same event ID. Verify a single inbox row. Do not automatically loop dead letters back to the consumer. See [Spring Kafka error handling](https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html).
