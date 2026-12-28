# Day 14 | Student Management Backend Mini Project

[WTN-FullStack-Practice](https://github.com/Saimanikanta540/WTN-FullStack-Practice) · Java 21 · Wipro TalentNext

**Local verification, 28 December 2026.** All five applications ran. Thirty-one Maven tests, 135 normal Newman assertions and ten separate recovery assertions passed. Desktop Postman screenshots remain outstanding. See [testing report](documentation/TESTING_REPORT.md) and [submission checklist](documentation/SUBMISSION_CHECKLIST.md).

## Problem and objectives

A registration office needs to maintain students and courses while an assessment team manages course-specific marks. The application lets these teams update records independently, verify references over HTTP, display combined information and observe registrations asynchronously. Each service owns its data. The design preserves the earlier lab database and demonstrates how dependency failures affect real requests.

## Architecture

```mermaid
flowchart LR
  P[Postman or client] --> G[Gateway 8080]
  G --> S[Student 8081]
  G --> C[Course 8082]
  G --> M[Marks 8083]
  G -. discovery .-> E[Eureka 8761]
  S -.-> E
  C -.-> E
  M -.-> E
  S -->|Feign + courseService breaker| C
  M -->|Feign| C
  M -->|Feign| S
  S --> SD[(studentdb)]
  C --> CD[(coursedb)]
  M --> MD[(marksdb)]
  S -->|after commit| K[Kafka student-events]
  K -->|marks-service-group| M
```

| Application | Default port | Responsibility |
| --- | ---: | --- |
| discovery-server | 8761 | Eureka registry and dashboard |
| api-gateway | 8080 | Reactive routing, load balancing and local CORS |
| student-service | 8081 | Student CRUD, filtering, pagination, protected course lookup and registration publisher |
| course-service | 8082 | Course CRUD and unique names and codes |
| marks-service | 8083 | Marks CRUD, reference validation, aggregation and event observation |

The modules reuse Day 13 with Spring Boot 4.2.1, Spring Cloud 2026.0.0, Web MVC, Jakarta Validation, Data JPA, MySQL 8, Netflix Eureka, Gateway WebFlux, OpenFeign, LoadBalancer, Resilience4j, Actuator, Spring Kafka and native Kafka 4.2.2. Springdoc 3.2.1 provides the three Swagger UIs. Each build includes its own Maven wrapper. See [architecture](documentation/ARCHITECTURE.md), [communications](documentation/MICROSERVICES_COMMUNICATION.md) and [review decisions](documentation/GENAI_REVIEW_SUMMARY.md).

## Setup

Use Java 21, PowerShell, an existing MySQL server and the native Day 12 Kafka installation. Run commands from Day-14-Backend-Mini-Project. Check the ports first. Leave unrelated processes running. The verification host had another listener on 8080, so the live Gateway used 18080. No containers are needed.

### Database

Student uses studentdb.students, Course uses coursedb.courses and Marks uses marksdb.marks. Existing tables are validated at startup. Preserve legacy student columns, local foreign keys and original records. Review [database setup](database/README.md) and [design](documentation/DATABASE_DESIGN.md) before considering initialization. On the existing lab server skip scripts 01–05. Only 06 was executed.

Configure credentials in each business service terminal using the local account for that schema. Do not commit credentials. Example for an interactive PowerShell session:

```powershell
$env:DB_HOST = 'localhost'
$env:DB_PORT = '3306'
$credential = Get-Credential -Message 'Local lab MySQL'
$env:DB_USERNAME = $credential.UserName
$env:DB_PASSWORD = $credential.GetNetworkCredential().Password
```

Close the configured terminals after the demonstration. The registry and Gateway need no database variables.

### Build and run

```powershell
foreach ($app in 'discovery-server','student-service','course-service','marks-service','api-gateway') {
    Push-Location $app
    try {
        .\mvnw.cmd clean test package
        if ($LASTEXITCODE) { throw "Build failed for $app" }
    } finally { Pop-Location }
}
```

Start each component in a separate terminal. Wait for readiness before advancing.

1. Run `.\kafka\scripts\start-kafka.ps1` and verify the existing student-events topic with `.\kafka\scripts\verify-topic.ps1`. See [Kafka setup](kafka/README.md).
2. Run `java -jar discovery-server/target/discovery-server-0.0.1-SNAPSHOT.jar`. Open [Eureka](http://localhost:8761/).
3. Run `java -jar student-service/target/student-service-0.0.1-SNAPSHOT.jar`.
4. Run `java -jar course-service/target/course-service-0.0.1-SNAPSHOT.jar`.
5. Run `java -jar marks-service/target/marks-service-0.0.1-SNAPSHOT.jar`.
6. Run `java -jar api-gateway/target/api-gateway-0.0.1-SNAPSHOT.jar`. If 8080 is occupied append `--server.port=18080` to this command only.

Check /actuator/health on each application port and wait for four UP clients in Eureka. All clients use http://localhost:8761/eureka/. For optional distribution testing start a second Student JAR with --server.port=8084 and inspect X-Service-Instance and X-Student-Service-Instance. [Eight observed request pairs](postman/results/distribution.txt) reached both instances.

## HTTP interface

Gateway matches /api/students, /api/courses and /api/marks and their descendants. StripPrefix=1 removes /api and lb:// resolves a service name through discovery. Browser origins are restricted to HTTP localhost ports 4200 and 5173. For the full request and response reference see [API documentation](documentation/API_DOCUMENTATION.md).

| Gateway path | Function |
| --- | --- |
| /api/students, /api/courses, /api/marks | GET arrays and POST creation. Append /{id} for GET, PUT and DELETE |
| /api/students/name/{name}, /department/{department} under /api/students | Substring and exact department searches |
| /api/students/paginated, /api/students/sorted | page, size, sortBy and direction as applicable |
| /api/students/{studentId}/course/{courseId} | Protected Feign course lookup |
| /api/marks/student/{studentId}, /api/marks/course/{courseId} | Filter marks |
| /api/marks/{id}/details | Combined mark, student and course |
| /api/marks/events, /api/marks/events/{eventId}, /api/marks/events/student/{studentId} | In-memory Kafka observations |

Example POST /api/students with a unique address:

```json
{"studentName":"Example Student","department":"CSE","email":"example-day14@example.test"}
```

Illustrative HTTP 201 response:

```json
{"studentId":101,"studentName":"Example Student","department":"CSE","email":"example-day14@example.test"}
```

Use a real generated ID, create a unique course, then submit both IDs and marks from 0 to 100. Creation returns 201, reads and replacements 200, deletion 204. Validation uses 400, missing resources 404 and duplicates 409. Never use a pre-existing record for cleanup.

### Swagger UI

| Service | Interactive UI | OpenAPI JSON |
| --- | --- | --- |
| Student | [Swagger](http://localhost:8081/swagger-ui/index.html) | [10 operations](http://localhost:8081/v3/api-docs) |
| Course | [Swagger](http://localhost:8082/swagger-ui/index.html) | [5 operations](http://localhost:8082/v3/api-docs) |
| Marks | [Swagger](http://localhost:8083/swagger-ui/index.html) | [11 operations](http://localhost:8083/v3/api-docs) |

## Postman and assessment

1. Import the [v2.1 collection](postman/Day-14-Backend-Mini-Project.postman_collection.json) or open **WTN Day 14 | Student Management Backend Mini Project** in My Workspace. Clear old environment ID overrides. Use gatewayBaseUrl=http://localhost:18080 when applicable. Leave scenario blank.
2. Run the entire collection in order. It generates an eight-character run tag, captures IDs, polls the event history and uses run-local guards on updates and deletes. Manual single sends do not reproduce Runner variable scope. Five outage probes skip by default. If interrupted, verify run-tag ownership before deleting temporary marks, course and student rows.
3. To repeat the healthy command-line run with Newman installed:

```powershell
newman run postman/Day-14-Backend-Mini-Project.postman_collection.json --env-var gatewayBaseUrl=http://localhost:18080
```

4. Review [Newman results](postman/results/summary.json), [JUnit XML](postman/results/newman.xml), [Maven tests](postman/results/maven.txt), [workspace comparison](postman/results/workspace.txt) and [database preservation](postman/results/preservation.txt).
5. Follow the [demonstration](documentation/DEMONSTRATION_GUIDE.md) and [controlled recovery runbook](documentation/FAILURE_RECOVERY.md). JUnit, Mockito, H2 and MockMvc provide isolated checks. Live requests additionally tested discovery, MySQL, Kafka and failures.

## Reliability and limitations

Student protects only the course lookup. Three failures in five opened the circuit. After 15 seconds it entered HALF_OPEN and two successful trials closed it. The fallback signals unavailability and leaves course null. Unknown resources still return 404.

The after-commit callback sends registration JSON keyed by student ID. Marks consumes it without creating a score. An acknowledged event survived consumer downtime. A database commit during broker downtime had no automatic replay. The last 200 observations are process-local and duplicate detection is temporary. Future work could include a separately approved email uniqueness migration, outbox, dead-letter handling, production discovery settings and controlled Gateway error mapping. No frontend or authentication is included.

## Screenshot index

The 24 live Chrome captures cover Swagger execution, Eureka, Gateway JSON, event history and breaker states. Twelve additional captures with the suffix -report show genuine saved text reports opened in Chrome. They are evidence of CLI output, not native Postman screens. Native request screenshots and the Postman Runner summary are blocked.

| Area | Captures |
| --- | --- |
| course-service | [course](screenshots/course-service/course.png) |
| database | [after-report](screenshots/database/after-report.png) · [before-report](screenshots/database/before-report.png) · [mysql-fixture-report](screenshots/database/mysql-fixture-report.png) |
| end-to-end | [aggregate](screenshots/end-to-end/aggregate.png) · [cleanup-report](screenshots/end-to-end/cleanup-report.png) |
| eureka | [registry](screenshots/eureka/registry.png) |
| gateway | [distribution-report](screenshots/gateway/distribution-report.png) · [search](screenshots/gateway/search.png) |
| kafka | [broker-report](screenshots/kafka/broker-report.png) · [consumer-report](screenshots/kafka/consumer-report.png) · [delayed](screenshots/kafka/delayed.png) · [event](screenshots/kafka/event.png) · [group-report](screenshots/kafka/group-report.png) · [kafka-recovery-report](screenshots/kafka/kafka-recovery-report.png) · [producer-report](screenshots/kafka/producer-report.png) · [topic-report](screenshots/kafka/topic-report.png) |
| marks-service | [marks](screenshots/marks-service/marks.png) |
| openfeign | [details](screenshots/openfeign/details.png) |
| resilience4j | [closed](screenshots/resilience4j/closed.png) · [fallback](screenshots/resilience4j/fallback.png) · [half-open](screenshots/resilience4j/half-open.png) · [open](screenshots/resilience4j/open.png) · [recovered](screenshots/resilience4j/recovered.png) |
| student-service | [registration](screenshots/student-service/registration.png) · [validation](screenshots/student-service/validation.png) |
| swagger | [courses-create](screenshots/swagger/courses-create.png) · [courses-execute](screenshots/swagger/courses-execute.png) · [courses](screenshots/swagger/courses.png) · [marks-create](screenshots/swagger/marks-create.png) · [marks-execute](screenshots/swagger/marks-execute.png) · [marks](screenshots/swagger/marks.png) · [students-create](screenshots/swagger/students-create.png) · [students-execute](screenshots/swagger/students-execute.png) · [students](screenshots/swagger/students.png) |
| testing | [maven-report](screenshots/testing/maven-report.png) |
