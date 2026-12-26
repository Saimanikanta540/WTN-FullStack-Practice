# Phase 3 local verification

Use the [Phase 2 runbook](PHASE_2.md) for Java 21, keys, shared JWT settings, registry, Auth, User and Gateway. Use the existing MySQL 8 server. Create only estate_property_db and estate_property_db_test if absent with utf8mb4 and utf8mb4_0900_ai_ci. Grant the property account access only to that pair. Never run the entire six-schema bootstrap for this phase.

## Build and startup

1. Set ESTATE_PROPERTY_DB_USER and ESTATE_PROPERTY_DB_PASSWORD privately for Property and Maven tests. Set ESTATE_UPLOAD_DIR to an absolute directory under Capstone-Project/runtime, for example the PowerShell expression `Join-Path (Resolve-Path .) 'runtime\uploads'` from Capstone-Project. Use a private local folder with no symlinks or junctions.
2. Generate two different random credentials of at least 32 characters using the Phase 2 procedure. Share ESTATE_PROPERTY_SERVICE_CREDENTIAL only between Auth and Property, and ESTATE_SEARCH_SERVICE_CREDENTIAL only between Search and Property. Give the build both. Auth must be restarted with the new credential. Both new services use JWT verification settings and the public key only. Search needs no database credentials.
3. From backend run `.\mvnw.cmd -B -ntp clean verify`. Start Eureka, Auth and User as in Phase 2. In separate configured terminals run `java -jar property-service/target/property-service-1.0.jar` and `java -jar search-service/target/search-service-1.0.jar`, then start Gateway. Verify five UP clients in Eureka.
4. Inspect [Property Swagger](http://127.0.0.1:8083/swagger-ui/index.html) and [Search Swagger](http://127.0.0.1:8084/swagger-ui/index.html). Use port 8540 for the workflow. Kafka is unnecessary.

## Listing workflow

All changes to existing listings need If-Match with the latest numeric version. Read the listing again after uploading or deleting images. A write checks the caller's enabled status with Auth. Ownership comes from the signed subject. See the [contracts](API_CONTRACTS.md) for visibility, filters and allowed transitions. Property uses row locks for changes and version checks for stale requests. Search calls only the protected property search API via Eureka.

Flyway V1 creates properties, property_images and event_outbox. Approval and rejection insert PENDING events in the same transaction as moderation. Removal does not emit an approval or rejection. Kafka publishing and the inbox await Phase 4.

Uploads accept JPEG, PNG and WebP up to 5 MiB each and five per listing. Java ImageIO with TwelveMonkeys WebP 3.15.3 validates decoded content up to 16 million pixels. Only generated storage keys are persisted. New files are removed on transaction rollback and deleted files after commit. A crash or failed cleanup may leave orphan files. Reconcile storage against property_images before manual cleanup.

## Verify

Follow the [collection guide](../postman/README.md). For the controlled outage, stop only the Property terminal with Ctrl+C. Send repeated searches via Gateway until Search logs CLOSED to OPEN. Verify HTTP 503. Restart Property and wait for registration plus the 15-second open interval. Two successful probes should move HALF_OPEN to CLOSED. If probes fail, allow another interval. Verify a genuine empty search separately.

Feign uses 1 s connect and 2 s read timeouts. The breaker evaluates the last 10 requests after at least 5 calls with a 50% failure threshold and two probes. No automatic retries. The search service keeps no catalog copy.

Site visits, enquiries, Kafka delivery and the React application remain deferred.

[Verification evidence](../postman/phase-3-results.txt) records the six-module build, Newman results, direct access checks, image comparisons, outbox verification and real outage recovery. Spring Data runs Hibernate schema validation after Flyway V1. Tests include a forced moderation rollback and a regression check that dashboard status counts sum to the listing total. The live run used disposable accounts and listings. These records and local image fixtures remain for inspection. No Kafka broker was started.
