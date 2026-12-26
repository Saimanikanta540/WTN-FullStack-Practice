# Working on ESTATE

## Scope and workflow

- Work only under `Capstone-Project/` in the existing WTN repository. Preserve both Wipro DOCX files, all lab exercises, MOTOR, databases and existing evidence. Never initialize nested Git or stage, commit or push without direction.
- Check Git status first. Read [requirements](docs/REQUIREMENTS.md) and the [phase plan](docs/IMPLEMENTATION_PLAN.md). Start Phase 2 only after approval. Implement a small end-to-end behavior, test it, then update the contract, status and evidence. Avoid empty services and speculative dependencies.
- Follow the [port map](README.md) and [service boundaries](docs/ARCHITECTURE.md). Leave port 8080 unused. Keep the React client behind the Gateway, discovery through Eureka and Search stateless. Use the ESTATE Compose project and topics only.

## Engineering rules

- Use Java 21, Maven Wrapper and the documented Boot and Cloud dependency management. Use constructor injection and clear controller, service, repository, entity and DTO packages. Put transactions, ownership checks and state transitions in services. Validate request DTOs and return response DTOs. Map exceptions centrally.
- Keep migrations immutable and service-local. Use Flyway, Hibernate `ddl-auto=validate`, UTC timestamps and `BigDecimal` for INR. Never join across schemas or add cross-service foreign keys. Preserve the database constraints in the [design](docs/DATABASE_DESIGN.md).
- Use OpenFeign with LoadBalancer and bounded Resilience4j calls. Return explicit dependency failures. Keep event IDs stable on retry. Persist notifications idempotently.
- Use React function components, JavaScript/JSX, controlled forms, Context, React Router, Tailwind, Lucide and one Gateway Axios client. Handle loading, empty, validation and failure states.

## Security and evidence

- Use environment-supplied credentials, BCrypt and signed expiring JWTs. Verify signature, issuer, audience, expiry and roles in the Gateway and receiving services. Protect service calls separately. Derive identity from verified claims and the authoritative listing. Reject public ADMIN registration.
- Keep secrets, keys, bearer tokens, local environments, runtime images and personal data out of Git, logs, events, screenshots and reports. Use placeholders in examples. Restrict origins and validate image ownership, bytes, size, count and storage paths.
- Test success, validation, authorization, ownership, concurrency and dependency failures as applicable. Follow the [testing strategy](docs/TESTING_STRATEGY.md). State what ran, what failed and what remains untested.
- Preserve the repository's Postman rules. Export only the latest tested workspace collection to `postman/Capstone-Project.postman_collection.json`, Collection v2.1, feature folders, collection `baseUrl=http://localhost:8540`. Retain requests, headers, bodies, variables and scripts without secret values. Compare with the workspace, verify clean import and execution, and update the main README with instructions, reports and direct screenshot links.
