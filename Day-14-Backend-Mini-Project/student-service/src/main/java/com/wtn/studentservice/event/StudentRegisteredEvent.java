package com.wtn.studentservice.event;

import java.time.Instant;

/**
 * Integration event contract published to the student-events Kafka topic.
 * Contains no credentials, email, or unnecessary personal information.
 */
public record StudentRegisteredEvent(
        String eventId,
        String eventType,
        int eventVersion,
        Long studentId,
        String studentName,
        String department,
        Instant occurredAt
) {
    public static final String TYPE_STUDENT_REGISTERED = "STUDENT_REGISTERED";
    public static final int CURRENT_VERSION = 1;
}
