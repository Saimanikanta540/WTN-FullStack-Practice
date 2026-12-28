package com.wtn.studentservice.event;

/**
 * Internal Spring application event published inside the registration transaction
 * and consumed only after database commit via @TransactionalEventListener(AFTER_COMMIT).
 */
public record StudentRegisteredDomainEvent(
        Long studentId,
        String studentName,
        String department
) {
}
