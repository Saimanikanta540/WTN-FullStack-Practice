# Controlled demonstrations

Run on isolated lab processes only. Keep dedicated IDs from the demonstration. Stop a component with Ctrl+C in the terminal that started it. Restart with the same settings. Never stop a shared process. Skip failure scenarios during the healthy collection run.

## Course dependency

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: at least 50 percent failures in last five calls
    OPEN --> HALF_OPEN: automatic after 15 seconds
    HALF_OPEN --> CLOSED: two successful calls
    HALF_OPEN --> OPEN: failure threshold reached
```

1. Run five successful GET /api/students/{studentId}/course/{courseId} calls. Check Student /actuator/circuitbreakers for courseService.
2. Stop Course. Repeat four times. Failures rose from 20% to 40% to 60%. The third failure opened the breaker. The fourth call was rejected locally. Student reads continued. The response retained student fields and a null course.
3. Inspect OPEN immediately. Avoid further trial calls until Course is ready. Observe HALF_OPEN after 15 seconds, restart Course, verify a direct Gateway course GET, wait for discovery refresh and send two protected calls. The first trial stayed HALF_OPEN and the second closed the breaker.
4. Missing student and course IDs return 404. CourseNotFoundException is excluded. The breaker does not cover Marks or direct Gateway routes.

See [Actuator snapshots](../postman/results/circuit.txt) and [transition log](../postman/results/transitions.txt). The measured OPEN interval was 15.017 seconds.

## Kafka

1. Stop Marks only. Register a new dedicated student and wait for the producer ACK. Restart Marks and wait for group reassignment. Poll /api/marks/events/student/{studentId} and compare the event ID, partition and offset. Student 35 was consumed after restart on partition 1 offset 2.
2. Stop the lab broker only. Register another unique student. Student 36 returned 201 and remained readable while the producer logged failure. Restart the same KRaft cluster. No event for 36 appeared after recovery. Student 37 produced a fresh ACK and matching consumed event. There is no automatic retry of a permanently failed publication.
3. Check the group using the [Kafka instructions](../kafka/README.md). All partition lags were zero. Remove only your temporary rows in marks, course, student order. Leave Kafka records intact.

For the five individual Postman probes, set an environment variable scenario to FALLBACK, OPEN, HALF_OPEN, CLOSED or DELAYED at the corresponding step. Set the temporary studentId and courseId as collection variables for the isolated probes. Run only the matching request. DELAYED uses the newly registered student's ID. Clear overrides before the next normal collection run. [Kafka results](../postman/results/kafka-recovery.txt).
