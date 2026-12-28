# Engineering review

The [Day 13 review](../../Day-13-GenAI-Evaluation/genai/04-code-review/CODE_REVIEW_REPORT.md), [AI validation](../../Day-13-GenAI-Evaluation/genai/05-evaluation/AI_OUTPUT_VALIDATION.md) and [readiness checklist](../../Day-13-GenAI-Evaluation/genai/06-backend-readiness/BACKEND_READINESS_CHECKLIST.md) informed the following decisions.

- Retained CR-01 through CR-04 and CR-09 for error mapping, smaller transaction boundaries, Feign error handling, missing events, registry refresh and load-balancer caching. MockMvc and the live collection exercised these paths.
- Applied CR-08 with Springdoc in the three business applications. Day 06 used 3.2.1. The [official version matrix](https://springdoc.org/faq.html) supports 3.2.1 with Boot 4.2.x. Checked all 26 operations and executed GET and POST from each UI. Gateway remains WebFlux only.
- Partially adopted CR-10 and CR-11. Externalized host, port and credentials, added bounded Gateway HTTP timeouts and restricted local CORS. Retained the existing Kafka mapper and discovery conventions. A custom Gateway error handler remains deferred. A direct route may return a transport error different from Marks' mapped 503.
- Restored independent name, department, paging and ordering queries. Allowlisted four mapped fields and added a deterministic ID tie-break. Rejected monolith-only student marks patches, score columns and joins to the old studentdb course catalog.
- Added tests for invalid sorting and paging and the actual Spring transaction listener with a mocked KafkaTemplate. Kept the original Day 13 tests.
- Deferred CR-05 email migration, CR-06 outbox and CR-07 dead letters/manual acknowledgement. Each changes operational or schema assumptions. The actual broker outage reproduced the commit/publication gap. No external AI dependency is part of the application.
