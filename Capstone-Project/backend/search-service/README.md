# SearchService

[Phase 3 implementation](../../docs/PHASE_3.md). Validate public filters and use discovery, OpenFeign and LoadBalancer to query PropertyService behind a Resilience4j breaker. Keep this service stateless and omit database dependencies.

**First verification** — Verify a 2BHK Vijayawada match, a valid empty page and an explicit 503 when the dependency fails.

[Service map](../../README.md) · [Architecture](../../docs/ARCHITECTURE.md) · [Test plan](../../docs/TESTING_STRATEGY.md)
