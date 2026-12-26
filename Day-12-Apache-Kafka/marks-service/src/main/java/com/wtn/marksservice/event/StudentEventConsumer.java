package com.wtn.marksservice.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;

/**
 * Consumes JSON registration events from student-events safely without unrestricted
 * Java class deserialization or infinite poison-pill retry loops.
 */
@Component
public class StudentEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(StudentEventConsumer.class);

    private final EventHistoryStore historyStore;
    private final ObjectMapper objectMapper;

    public StudentEventConsumer(EventHistoryStore historyStore) {
        this.historyStore = historyStore;
        this.objectMapper = new ObjectMapper();
    }

    @KafkaListener(
            topics = "${app.kafka.topic.student-events:student-events}",
            groupId = "${spring.kafka.consumer.group-id:marks-service-group}"
    )
    public void consume(
            @Payload String payload,
            @Header(KafkaHeaders.RECEIVED_TOPIC) String topic,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset) {
        processMessage(payload, topic, partition, offset);
    }

    public boolean processMessage(String payload, String topic, int partition, long offset) {
        if (payload == null || payload.isBlank()) {
            log.warn("[KAFKA INVALID] Blank payload ignored (topic={}, partition={}, offset={})", topic, partition, offset);
            return false;
        }

        StudentRegisteredEvent event;
        try {
            event = objectMapper.readValue(payload, StudentRegisteredEvent.class);
        } catch (Exception ex) {
            log.warn("[KAFKA MALFORMED] Unparseable payload ignored (topic={}, partition={}, offset={}): {}",
                    topic, partition, offset, ex.getMessage());
            return false;
        }

        if (event == null
                || event.eventId() == null || event.eventId().isBlank()
                || !StudentRegisteredEvent.TYPE_STUDENT_REGISTERED.equals(event.eventType())
                || event.studentId() == null
                || event.studentName() == null || event.studentName().isBlank()
                || event.department() == null || event.department().isBlank()) {
            log.warn("[KAFKA UNSUPPORTED] Invalid or unsupported event ignored (topic={}, partition={}, offset={})",
                    topic, partition, offset);
            return false;
        }

        int version = event.eventVersion() != null ? event.eventVersion() : 1;
        ConsumedEventRecord record = new ConsumedEventRecord(
                event.eventId(),
                event.eventType(),
                version,
                event.studentId(),
                event.studentName(),
                event.department(),
                topic,
                partition,
                offset,
                Instant.now(),
                "PROCESSED"
        );

        if (!historyStore.recordIfAbsent(record)) {
            log.warn("[KAFKA DUPLICATE] Ignored duplicate eventId={} studentId={} (topic={}, partition={}, offset={})",
                    event.eventId(), event.studentId(), topic, partition, offset);
            return false;
        }

        log.info("Received STUDENT_REGISTERED event: eventId={}, studentId={}, studentName={}, department={}, topic={}, partition={}, offset={}, processedAt={}",
                record.eventId(), record.studentId(), record.studentName(), record.department(),
                record.topic(), record.partition(), record.offset(), record.processedAt());
        return true;
    }
}
