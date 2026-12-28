# Service communication

```mermaid
sequenceDiagram
  participant G as Gateway
  participant M as Marks
  participant L as Eureka-backed LoadBalancer
  participant S as Student
  participant C as Course
  G->>M: GET /marks/{id}/details
  M->>M: Read local mark
  M->>L: Resolve student-service
  M->>S: GET /students/{studentId}
  M->>L: Resolve course-service
  M->>C: GET /courses/{courseId}
  M-->>G: MarksDetailsResponse
  G->>S: GET /students/{studentId}/course/{courseId}
  S->>L: Resolve course-service
  S->>C: Protected GET /courses/{courseId}
  S-->>G: StudentCourseResponse or business error
```

The clients use names, with no configured downstream host. Marks validates both IDs before writes. A missing reference gives 404 and dependency unavailability gives 503. Avoid holding a database transaction while waiting for a peer. Validation is a point-in-time check. It cannot prevent subsequent deletion in a different service.

```mermaid
flowchart LR
  A[After commit] --> B[JSON keyed by studentId]
  B --> C[student-events]
  C --> D[marks-service-group]
  D --> E{Valid new event ID?}
  E -->|yes| F[Bounded history of 200]
  E -->|no| G[Log and ignore]
  F --> H[GET /marks/events]
  B -->|failure| I[Log without compensating delete]
```

EventHistoryStore synchronizes insert and lookups. Duplicate detection is limited to retained IDs and the current process. Offset auto-commit, memory eviction, rebalances and restarts preclude exactly-once guarantees. Synchronous reads still use Feign.
