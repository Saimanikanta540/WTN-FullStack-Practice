package com.wtn.marksservice.event;

import java.time.Instant;

/**
 * Local DTO contract matching the JSON published to student-events.
 * No Student Service entity classes are imported.
 */
public record StudentRegisteredEvent(
        String eventId,
        String eventType,
        Integer eventVersion,
        Long studentId,
        String studentName,
        String department,
        Instant occurredAt
) {
    public static final String TYPE_STUDENT_REGISTERED = "STUDENT_REGISTERED";
}
