package com.wtn.studentservice.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * Publishes StudentRegisteredEvent asynchronously AFTER the studentdb transaction commits.
 * Uses String key (studentId) and UTF-8 JSON value (no type-header coupling).
 */
@Component
public class StudentEventProducer {

    private static final Logger log = LoggerFactory.getLogger(StudentEventProducer.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topicName;

    public StudentEventProducer(KafkaTemplate<String, String> kafkaTemplate,
                                @Value("${app.kafka.topic.student-events:student-events}") String topicName) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = new ObjectMapper();
        this.topicName = topicName;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onStudentRegistered(StudentRegisteredDomainEvent domainEvent) {
        publishStudentRegistered(domainEvent);
    }

    public StudentRegisteredEvent publishStudentRegistered(StudentRegisteredDomainEvent domainEvent) {
        StudentRegisteredEvent event = new StudentRegisteredEvent(
                UUID.randomUUID().toString(),
                StudentRegisteredEvent.TYPE_STUDENT_REGISTERED,
                StudentRegisteredEvent.CURRENT_VERSION,
                domainEvent.studentId(),
                domainEvent.studentName(),
                domainEvent.department(),
                Instant.now()
        );

        String key = String.valueOf(event.studentId());
        String payload;
        try {
            payload = objectMapper.writeValueAsString(event);
        } catch (Exception ex) {
            log.error("[KAFKA PRODUCER FAILED] Serialization error for eventId={} studentId={} topic={}: {}",
                    event.eventId(), event.studentId(), topicName, ex.getMessage());
            return event;
        }

        try {
            CompletableFuture<SendResult<String, String>> future = kafkaTemplate.send(topicName, key, payload);
            future.whenComplete((result, ex) -> {
                if (ex != null) {
                    log.error("[KAFKA PRODUCER FAILED] eventId={} studentId={} topic={} reason={}",
                            event.eventId(), event.studentId(), topicName, ex.getMessage());
                } else if (result != null && result.getRecordMetadata() != null) {
                    var meta = result.getRecordMetadata();
                    log.info("[KAFKA PRODUCER ACK] eventId={} studentId={} topic={} partition={} offset={}",
                            event.eventId(), event.studentId(), meta.topic(), meta.partition(), meta.offset());
                }
            });
        } catch (Exception ex) {
            // Database transaction has already committed; do not pretend publish succeeded.
            log.error("[KAFKA PRODUCER FAILED] Broker unavailable for eventId={} studentId={} topic={} reason={}",
                    event.eventId(), event.studentId(), topicName, ex.getMessage());
        }
        return event;
    }
}
