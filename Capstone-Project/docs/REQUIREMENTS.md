# Project 15 requirements and acceptance

## Official sources

1. [Wipro capstone case studies](Capstone%20Project.docx) — “Common technical requirements for all 17 projects”, “15. Real Estate Property Management System”, “Common microservices architecture” and the 100-mark assessment.
2. [Wipro hands-on labs](HANDS-ON%20LAB%20EXERCISES%20-%20Copy.docx) — “CAPSTONE HANDS-ON LAB EXERCISES”, from setup through final submission. Backend and React practicals inform the techniques below. The daily practical score of 10 is separate.

The supplied repository had no `docs/` directory. These are unchanged copies of the matching Wipro downloads without the duplicate-download suffix `(2)`.

**Official goal.** Give owners and agents a place to list properties. Let customers search, inspect and enquire about properties for rent or sale. Demonstrate a customer searching for a **2BHK apartment in Vijayawada**, viewing the details and scheduling a site visit with its agent.

## Functional coverage

The left column follows Project 15. The right column defines proposed, testable ESTATE acceptance criteria. Registration and profiles are implemented. Phase 3 adds listing, image, location, search, deal and moderation APIs. See the Phase 3 runbook for verification status.

| Official module | Acceptance evidence |
| --- | --- |
| Customer and Agent Registration | Both roles can register, sign in and maintain their own profiles. Reject duplicate email and public ADMIN signup. |
| Property Listing Management | An agent creates and edits an owned listing. Another agent cannot edit it. The listing stays hidden until approved. |
| Property Image Upload | The owner can add, retrieve and delete valid images. Reject spoofed, oversize, sixth and unauthorized files. |
| Property Search and Filtering | City, locality, type, purpose, BHK and price filters find only approved AVAILABLE listings. Distinguish no matches from a failed lookup. |
| Location-Based Property Details | Opening a result shows city, locality, address, area, price basis, images and agent reference for that listing. |
| Property Enquiry Management | Customers see their own questions and responses. Only the assigned agent can reply. Closed threads reject replies. |
| Site Visit Scheduling | Request a future slot with the listing agent. Confirm, reject, cancel or complete within the allowed transitions. Two concurrent confirmations cannot double-book that agent. |
| Rental and Sale Management | RENT shows monthly INR, SALE total INR. Mark the matching deal RENTED or SOLD and remove it from public results. |
| Admin Dashboard | A provisioned administrator manages users, reviews or removes listings and sees counts. Ordinary accounts cannot invoke admin APIs. |

## Common technical requirements and lab adaptation

- **Frontend** — Angular or React, responsive role-based dashboards, validated forms, routing, login and registration, secure JWT handling and REST integration. Adapt student, course and marks views into profiles, listings, enquiries and visits.
- **Backend** — Project 15 names AuthService, UserService, PropertyService, SearchService, EnquiryService, VisitService and NotificationService. Add the common Spring Cloud Gateway and service discovery. Register with Eureka and demonstrate inter-service communication and gateway routing.
- **Persistence and APIs** — Spring Boot REST CRUD, MySQL, Spring Data JPA and Hibernate. Apply the labs’ pagination, sorting, queries, relationships, validation, exception mapping, logging, Swagger/OpenAPI and Postman checks where applicable.
- **Security and messaging** — Spring Security, JWT, role checks and authorized and unauthorized tests. Adapt the example registration event to real estate events consumed in another service for notifications. Show Resilience4j behavior when a service fails.
- **Verification** — JUnit, Mockito, forms, API and integration debugging. Use GenAI for explanations, test ideas, documentation, debugging and review. Validate suggestions against source and real runs. See the [demonstration and submission checklist](TESTING_STRATEGY.md).

## Decisions specific to ESTATE

The project brief selects Java 21, React/Vite, a Gateway-only client, the [ports and stack](../README.md), Flyway, separate schemas, OpenFeign and LoadBalancer, local images and a persistent Kafka-backed inbox. Owners act as AGENT. CUSTOMER, AGENT and ADMIN replace the sample school roles. Location uses address fields. Deal completion changes availability, with no payments or contracts. Notifications stay in-app.

The [REST state transitions](API_CONTRACTS.md), 30-minute visit slots, [storage constraints](DATABASE_DESIGN.md), [security and failure policies](ARCHITECTURE.md) and [event delivery design](KAFKA_EVENTS.md) are implementation proposals. No separate search database, school-domain features or extra payment service are in scope.

## Official assessment and remaining evidence

| Evaluation component | Marks | Evidence needed for assessment |
| --- | ---: | --- |
| Problem understanding and requirements | 10 | This mapping and a viva explanation of the customer journey |
| Frontend development (Angular/React) | 15 | Responsive role views, validations, loading and error behavior |
| Spring Boot microservices architecture | 20 | Diagram, running registry, Gateway routes, service call and outage recovery |
| AuthService and JWT security | 10 | Login, token verification, role and ownership denials |
| Database integration and REST APIs | 15 | Migrations, stored records, CRUD, Swagger and tested Postman requests |
| Kafka implementation | 10 | Producer, consumer, inbox persistence, replay and failure handling |
| Testing and exception handling | 10 | Unit, API and integration results with safe error responses |
| Project demonstration and viva | 10 | Vijayawada scenario, GitHub submission, explanation and evidence |
| **Total** | **100** | **Coverage plan only. No marks claimed.** |
