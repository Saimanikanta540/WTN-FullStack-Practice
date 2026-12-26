package com.wtn.marksservice.event;

import java.time.Instant;

public record ConsumedEventRecord(
        String eventId,
        String eventType,
        int eventVersion,
        Long studentId,
        String studentName,
        String department,
        String topic,
        int partition,
        long offset,
        Instant processedAt,
        String status
) {
}
