# ESTATE | Real Estate Property Management System

Wipro TalentNext Phase 2 · Individual capstone · Project 15 · Due 29 December 2026

[WTN-FullStack-Practice](https://github.com/Saimanikanta540/WTN-FullStack-Practice) / Capstone-Project

Agents and owners will list properties for rent or sale. Customers will find approved homes, ask questions and arrange visits. Administrators will moderate listings and manage accounts. The demonstration follows a customer finding a **2BHK apartment in Vijayawada**, opening its details and scheduling a visit with the listing agent.

**Phases 1 through 4 tested locally.** [Build, configuration and startup](docs/PHASE_2.md) cover Eureka, Auth, User and Gateway. [Phase 3](docs/PHASE_3.md) adds Property and Search. The [Phase 3 report](postman/phase-3-results.txt) records 23 passing JUnit tests, 44 live requests, 57 passing Newman assertions and a successful PropertyService restart. [Phase 4](docs/PHASE_4.md) adds enquiries, visits, Kafka delivery and the notification inbox. [Phase 4 evidence](postman/phase-4-results.txt) covers 45 passing Maven tests, 83 Postman requests, 124 passing assertions including polling, and Kafka recovery. The [React frontend](frontend/README.md) is implemented and tested with simulated Gateway responses. Live browser verification remains pending.

## Find the design

| Question | Read |
| --- | --- |
| What does Wipro assess and how will we show it? | [Requirements and 100-mark rubric](docs/REQUIREMENTS.md) |
| Who owns each operation and how do failures propagate? | [Architecture and diagram](docs/ARCHITECTURE.md) |
| Where is state stored? | [Database design](docs/DATABASE_DESIGN.md) |
| What will clients send and receive? | [REST contracts](docs/API_CONTRACTS.md) and [Kafka events](docs/KAFKA_EVENTS.md) |
| What is next and how will we verify it? | [Seven phases](docs/IMPLEMENTATION_PLAN.md), [test plan](docs/TESTING_STRATEGY.md) and [contributor guide](AGENTS.md) |

## Planned local deployment

The React client calls only the Gateway. Seven business services and the Gateway register with Eureka. Six own independent schemas on the existing MySQL server. Search delegates to Property through OpenFeign and LoadBalancer. Kafka feeds a durable in-app inbox.

| Component | Port | Responsibility |
| --- | ---: | --- |
| [Frontend](frontend/) | 5173 | Role-based React dashboards, forms and navigation |
| [API Gateway](backend/api-gateway/) | 8540 | Routes, JWT checks and CORS |
| [Eureka Server](backend/discovery-server/) | 8761 | Service registry |
| [AuthService](backend/auth-service/) | 8081 | Registration, login, tokens and account administration |
| [UserService](backend/user-service/) | 8082 | Customer and agent profiles |
| [PropertyService](backend/property-service/) | 8083 | Listings, images, moderation and deals |
| [SearchService](backend/search-service/) | 8084 | Filters and resilient property lookup, no database |
| [EnquiryService](backend/enquiry-service/) | 8085 | Questions and replies |
| [VisitService](backend/visit-service/) | 8086 | Appointments and conflicts |
| [NotificationService](backend/notification-service/) | 8087 | Kafka consumer and persistent inbox |
| MySQL | 3306 | Existing server, ESTATE schemas only |
| Kafka | 9092 | Dedicated loopback broker for local development |

## Prerequisites and selected versions

The Phase 2 Maven reactor compiled with the versions below. See the Phase 4 and frontend runbooks for the current local setup.

- **Java and build** — JDK 21, Maven Wrapper 3.3.4 with Maven 3.10.2. [Spring Boot 4.2](https://docs.spring.io/spring-boot/4.2/system-requirements.html) supports Java 21 and Maven 3.6.3+. On this Windows machine Java and javac are 21.0.5. Maven 3.10.2 runs from the wrapper cache. Standalone Maven 3.9.6 works by full path. Global `mvn` is absent from PATH.
- **Services** — [Boot parent 4.2.1](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-dependencies/4.2.1/spring-boot-dependencies-4.2.1.pom), [Cloud BOM 2026.0.0](https://github.com/spring-cloud/spring-cloud-release/wiki/Spring-Cloud-2026.0-Release-Notes) for Boot 4.2, [springdoc 3.2.1](https://springdoc.org/faq.html#_what_is_the_compatibility_matrix_of_springdoc_openapi_with_spring_boot) for MVC OpenAPI and Swagger UI. Cloud manages Eureka, Gateway, OpenFeign, LoadBalancer and CircuitBreaker 5.1.0 with Resilience4j 2.4.0.
- **Boot-managed dependencies** — Spring Web MVC, Data JPA, Hibernate 7.4.18.Final, Security 7.2.1 with JWT and BCrypt, Jakarta Validation 3.1.1, Flyway 12.11.0 including [flyway-mysql](https://documentation.red-gate.com/flyway/reference/database-driver-reference/mysql), Spring Kafka 4.2.1, JUnit Jupiter 6.1.3 and Mockito 5.24.0. Include only what each service uses.
- **Database exception** — local MySQL Server and Workbench 8.0.40. Pin [Connector/J 9.7.0](https://dev.mysql.com/doc/relnotes/connector-j/en/news-9-7-0.html) for explicit 8.0 support. Oracle's [26.10 compatibility table](https://dev.mysql.com/doc/connector-j/en/connector-j-versions.html) lists 8.4+ for Boot's default driver despite [different release guidance](https://dev.mysql.com/doc/connector-j/en/connector-j-whats-new.html). [Hibernate 7.4 MySQL dialect](https://github.com/hibernate/hibernate-orm/blob/7.4.18/hibernate-core/src/main/java/org/hibernate/dialect/MySQLDialect.java) supports MySQL 8.0. Verify migrations and the driver against the local server during implementation.
- **Infrastructure** — Docker CLI 29.8.2, Compose 5.5.1 and Postman Desktop available. [Apache Kafka 4.4.0](https://kafka.apache.org/44/getting-started/docker/) matches Boot's client version. Reserve port 9092 for this isolated broker before running it in Phase 4. Leave other brokers and databases alone.
- **UI** — Node 24.14.0 and npm 11.5.2 meet the [Vite](https://vite.dev/guide/) and [Router](https://registry.npmjs.org/react-router-dom/7.18.8) engine requirements. Installed versions include React and React DOM 19.3.1, Vite 8.4.6 with React plugin 6.4.0, Tailwind CSS and its Vite plugin 4.3.5, React Router DOM 7.18.8, Axios 1.23.0 and Lucide React 1.96.0. Use JSX and Context. Run npm ci and npm run dev from frontend, then open http://localhost:5173.

## Safe Phase 1 check

From `Capstone-Project` in PowerShell, validate the Compose model without starting containers.

```powershell
docker compose -f .\compose.yaml config --quiet
```

See the [placeholder configuration](.env.example) for the proposed environment names. Supply each process only its own values in later phases. Never put secrets in the Vite client. Follow the phase-specific database instructions. Never use MOTOR or a lab schema for testing.

## Submission evidence

Import [ESTATE - Phase 4 Backend](postman/Capstone-Project.postman_collection.json) in Postman. Use the [local variable and runner checklist](postman/README.md) and run all folders in order against http://localhost:8540. [Earlier Phase 2 report](postman/phase-2-results.txt) covers 11 JUnit tests and 23 Newman assertions. See the [screenshot index](screenshots/README.md).

## Browser evidence, 28 December 2026

Chrome screenshots use test-only intercepted Gateway responses. The sample listing has no cover photo in the marketplace check. The workflow test separately uploads and retrieves a PNG. Widths are CSS pixels.

| Screen | Width |
| --- | --- |
| home | [360](screenshots/frontend/home-360.png) / [390](screenshots/frontend/home-390.png) / [768](screenshots/frontend/home-768.png) / [1024](screenshots/frontend/home-1024.png) / [1280](screenshots/frontend/home-1280.png) / [1440](screenshots/frontend/home-1440.png) |
| search | [360](screenshots/frontend/search-360.png) / [390](screenshots/frontend/search-390.png) / [768](screenshots/frontend/search-768.png) / [1024](screenshots/frontend/search-1024.png) / [1280](screenshots/frontend/search-1280.png) / [1440](screenshots/frontend/search-1440.png) |
| login | [360](screenshots/frontend/login-360.png) / [390](screenshots/frontend/login-390.png) / [768](screenshots/frontend/login-768.png) / [1024](screenshots/frontend/login-1024.png) / [1280](screenshots/frontend/login-1280.png) / [1440](screenshots/frontend/login-1440.png) |
| customer | [390](screenshots/frontend/customer-390.png) / [1280](screenshots/frontend/customer-1280.png) |
| editor | [390](screenshots/frontend/editor-390.png) / [1280](screenshots/frontend/editor-1280.png) |
| admin | [390](screenshots/frontend/admin-390.png) / [1280](screenshots/frontend/admin-1280.png) |
