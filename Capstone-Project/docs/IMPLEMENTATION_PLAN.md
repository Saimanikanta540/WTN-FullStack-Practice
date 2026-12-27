# Accelerated implementation plan

See [Phase 4](PHASE_4.md) for current backend configuration, implementation and outstanding live checks.

Target submission is **29 December 2026**. These dates are proposed milestones in IST. Phases 1–3 are complete locally. Await approval before starting Phase 4.

| Phase | Target | Deliverable and exit check |
| --- | --- | --- |
| 1. Requirements and project initialization | 26 Dec | Preserve sources, map assessment, document boundaries, contracts and tests. Check Compose and review SQL statically. |
| 2. AuthService, UserService, Eureka and Gateway | 26–27 Dec | Add the Maven Wrapper and build configuration. Verify ESTATE schema ownership before authorized setup. Implement account and profile migrations, admin provisioning, login, JWT, discovery, routes and CORS. Demonstrate allowed and denied requests through port 8540. |
| 3. PropertyService, SearchService and image upload | 27 Dec | Deliver agent CRUD, secure files, moderation, availability and deals. Verify the Vijayawada search through Feign and the circuit breaker's outage and recovery paths. |
| 4. EnquiryService, VisitService, Kafka and NotificationService | 27–28 Dec | Add replies, slot conflict protection, broker topics, producer outboxes and inbox. Verify one confirmation under contention, all nine event types, replay and dead letters. |
| 5. Google Stitch UI design | 28 Dec | Design responsive public, customer, agent and admin flows. Review form, loading, empty, denied and failed states against API fields before writing JSX. |
| 6. React frontend and API integration | 28–29 Dec | Implement approved designs with Vite, Context and Router. Exercise login, moderation, discovery, booking and notifications through the Gateway on mobile and desktop. |
| 7. End-to-end testing and final submission | 29 Dec | Run the [test and viva checklist](TESTING_STRATEGY.md), fix regressions, validate the exported Postman collection, index screenshots and verify the submission package and repository URL. |

Keep a working demonstration path at each step. Check failures and update documentation alongside each feature. The schedule leaves little integration time. Prioritize the nine required modules, authorization, persistence and repeatable evidence over visual extras. Report any unmet criterion explicitly.
