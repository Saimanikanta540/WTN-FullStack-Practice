# Verification and demonstration

See [Phase 4](PHASE_4.md) for current backend configuration, implementation and outstanding live checks.

See the [Phase 2 execution report](../postman/phase-2-results.txt). The [Phase 3 execution report](../postman/phase-3-results.txt) includes the property workflow and live circuit breaker transitions. [Phase 4 results](../postman/phase-4-results.txt) cover the full reactor, live collection, event replay, broker outage and database reconciliation. Record actual commands, environment, expected and observed outcomes, failures and evidence during implementation. Use only dedicated ESTATE test data and sanitized examples.

## Checks by layer

| Layer | Verification and expected result |
| --- | --- |
| Unit | JUnit Jupiter and Mockito for service decisions, happy paths, missing records, duplicates, price scale and transitions. Inject a clock for time boundaries. Verify failed checks cause no save, file write or event. |
| Persistence | On an authorized isolated MySQL instance, run per-service Flyway migrations twice and check Hibernate validation. Verify uniqueness, paging, sorting and scoped queries. Race two confirmations for one agent and slot across different properties. Expect one success, one 409. Cancel and rebook. Race two uploads for the last image slot. |
| REST | MockMvc for MVC contracts and validation, Gateway route tests and a Postman run for all external methods. Verify status, DTO, errors, headers, pagination and stored results. Compare Springdoc schemas and Swagger UI behavior with the [contract](API_CONTRACTS.md). Include 404, 409, 412, 413, 415, 428, 503 and sanitized 500 paths. |
| Security | Reject duplicate accounts and public ADMIN creation. Check BCrypt storage without printing hashes. Test missing, malformed, expired, wrongly signed, wrong-issuer and wrong-audience JWTs, disabled login, 401 vs 403, cross-owner IDs, forged identity headers and denied origins. Prove direct calls retain authorization and Gateway cannot reach internal routes. |
| Images | Check JPEG, PNG and WebP decoding, exactly 5 MB and one byte over, sixth file, fake MIME, corrupted data, oversized dimensions, path escape, deletion, rollback cleanup, owner-only writes and loss of public access after moderation. |
| Discovery and resilience | Check Eureka registrations and Gateway routes. In the isolated demo stop only the ESTATE PropertyService. Observe CLOSED → OPEN → HALF_OPEN → CLOSED after recovery. Expect explicit 503, no false empty search and no unverified bookings. Verify a genuine no-match search separately. |
| Kafka | Exercise [all nine events](KAFKA_EVENTS.md), recipient isolation, persistence across restart, duplicate replay, rollback, broker downtime, bounded retries, invalid schema, dead-letter handling and controlled replay. Verify exactly one stored notification per event ID. |
| React | Run the production build. Test desktop and mobile role flows, keyboard navigation, labels, required fields, rejected files and dates, protected deep links, reload, logout, loading, no matches, outage and recovery. Check the browser network panel for Gateway-only API and image requests. |

Use GenAI to suggest cases, explain failures and review code or API docs with redacted inputs. Reproduce defects, inspect safe correlation IDs and rerun affected tests before recording a fix.

## Official walkthrough and viva

1. Introduce ESTATE, the user problem and the [architecture](ARCHITECTURE.md). Explain database boundaries, Gateway authentication and discovery.
2. With test accounts, have an agent publish a 2BHK APARTMENT in Vijayawada with locality, price, address and photo. Show it is absent before approval. Approve as ADMIN and show the agent's inbox.
3. Sign in as CUSTOMER. Search Vijayawada, APARTMENT and BHK 2. Open the matching details, verify location and price basis, then request a future visit. Verify the appointment goes to the listing agent.
4. Have the agent confirm. Show the confirmed time and persistent customer notification. Demonstrate an unauthorized action, a slot conflict and the service outage and recovery separately.
5. Explain the REST request, Feign call, Kafka record, deduplication and database change using sanitized evidence. Show the GitHub repository, tests and documentation. Be ready to explain design trade-offs and remaining limitations.

## Submission checklist

- [ ] Complete frontend and backend source, reproducible setup, GitHub URL and verified submitted revision.
- [ ] Database SQL bootstrap and all Flyway scripts, architecture diagram and current project documentation.
- [ ] Latest [tested Postman export](../postman/), checked against the workspace and rerun after import.
- [ ] Preserved execution reports and [actual screenshots](../screenshots/) indexed directly in the [README](../README.md).
- [ ] Demonstration video or live demonstration covering the walkthrough and viva topics.

## Frontend checks, 28 December 2026

Run commands in [frontend](../frontend/README.md). On 28 December 2026 npm run lint and npm run build succeeded, npm audit reported zero vulnerabilities and git diff --check passed. Eight Vitest/React Testing Library checks cover authorization, login expiry, pending signup, search parameters and ranges, retries, upload limits and slot boundaries. Nine Playwright checks passed in desktop Chrome with responsive viewports. Public screens were checked at 360, 390, 768, 1024, 1280 and 1440 px. Two role walkthroughs at 390 and 1280 px exercise signup, listing creation, PNG upload, versioned edits, moderation, account controls, enquiry response, confirmation, inbox, profile update and sale. The ninth test checks return to a protected action and Escape dismissal. [Captures](../screenshots/README.md) include horizontal overflow checks.

The Gateway was offline. All frontend test responses are simulated. Phase 4 live backend evidence is separate. Repeat the scenario with live accounts, real uploads, Kafka delivery, concurrent edits, rejection, cancellation, elapsed completion and a rental before final submission. Verify keyboard flow, contrast and touch behavior on physical devices.
