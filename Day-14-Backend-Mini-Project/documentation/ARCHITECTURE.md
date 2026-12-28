# System architecture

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

Each module has an independent POM and Maven wrapper. Eureka has no database. Gateway is reactive WebFlux with discovery-based lb:// routes and StripPrefix=1. Each business application owns a Spring MVC API, request validation, exception mapping, JPA repositories and one schema. Application names are the routing keys. Marks has no database links to Student or Course. Direct ports are for operations, documentation and demonstrations.

## Registration

```mermaid
sequenceDiagram
  participant G as Gateway
  participant S as Student
  participant D as studentdb
  participant K as Kafka
  participant M as Marks
  G->>S: POST /students
  S->>S: Validate request and check email
  alt Invalid or duplicate
    S-->>G: 400 or 409
  else Valid
    S->>D: Insert student
    S->>S: Raise local domain event
    D-->>S: Commit
    S->>K: Send StudentRegisteredEvent
    S-->>G: 201 with studentId
    K-->>S: Async ACK or failure
    K->>M: Registration event
    M->>M: Validate and record observation
  end
```

The callback can complete on either side of the HTTP response. A committed student does not imply successful broker delivery. Nothing in this flow assigns marks.
