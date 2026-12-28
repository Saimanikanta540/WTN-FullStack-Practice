# Wipro demonstration

```mermaid
flowchart TD
  A[Verify topic and Eureka] --> B[Register unique student]
  B --> C[Observe registration ACK and consumption]
  C --> D[Create course]
  D --> E[Save marks after reference checks]
  E --> F[Read aggregate and protected course lookup]
  F --> G[Demonstrate course outage and recovery]
  G --> H[Restart Marks and Kafka separately]
  H --> I[Execute Swagger requests]
  I --> J[Remove dedicated records and verify preservation]
```

1. Follow [startup](../README.md). Show the four UP clients and verify each health endpoint. Explain why the Gateway strips one prefix.
2. Run the normal collection once in order. Watch generated IDs, duplicate and validation responses, and polling. The last folder removes that run's fixtures.
3. For an interactive demonstration use a second set of dedicated records. Record IDs immediately. Explain the difference between a durable mark and a registration notification. Show the same ID and score in /marks/{id}/details and the student and course in /students/{studentId}/course/{courseId}.
4. Use the [controlled procedure](FAILURE_RECOVERY.md). Explain the distinction between an unavailable course and an unknown course. Compare a delayed Kafka event with a failed publish.
5. Open each Swagger page. Expand GET by ID, select Try it out, enter a dedicated ID and Execute. POST examples require unique fields and valid references. Remove any additional demo records via Gateway.
6. Confirm successful DELETE responses and compare the retained records. Stop only processes started for this exercise. Review [evidence](TESTING_REPORT.md).
