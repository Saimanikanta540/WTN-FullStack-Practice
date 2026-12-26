package com.wtn.studentservice;

import com.wtn.studentservice.event.StudentEventProducer;
import com.wtn.studentservice.event.StudentRegisteredDomainEvent;
import com.wtn.studentservice.event.StudentRegisteredEvent;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.apache.kafka.common.TopicPartition;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.concurrent.CompletableFuture;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Broker-independent unit tests for StudentEventProducer (mocked KafkaTemplate).
 */
class StudentEventProducerTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void publishesValidPayloadWithStudentIdKeyAndUniqueEventId() throws Exception {
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, String> template = mock(KafkaTemplate.class);
        RecordMetadata meta = new RecordMetadata(new TopicPartition("student-events", 1), 0L, 42, 0L, 0, 0);
        SendResult<String, String> sendResult = new SendResult<>(new ProducerRecord<>("student-events", "101", "{}"), meta);
        when(template.send(anyString(), anyString(), anyString()))
                .thenReturn(CompletableFuture.completedFuture(sendResult));

        StudentEventProducer producer = new StudentEventProducer(template, "student-events");
        StudentRegisteredEvent e1 = producer.publishStudentRegistered(new StudentRegisteredDomainEvent(101L, "Anika", "CSE"));
        StudentRegisteredEvent e2 = producer.publishStudentRegistered(new StudentRegisteredDomainEvent(102L, "Ravi", "ECE"));

        assertNotNull(e1.eventId());
        assertNotEquals(e1.eventId(), e2.eventId());

        ArgumentCaptor<String> topicCap = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> keyCap = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> valCap = ArgumentCaptor.forClass(String.class);
        verify(template, times(2)).send(topicCap.capture(), keyCap.capture(), valCap.capture());

        assertEquals("student-events", topicCap.getAllValues().get(0));
        assertEquals("101", keyCap.getAllValues().get(0));

        JsonNode json = mapper.readTree(valCap.getAllValues().get(0));
        assertEquals("STUDENT_REGISTERED", json.get("eventType").asText());
        assertEquals(1, json.get("eventVersion").asInt());
        assertEquals(101L, json.get("studentId").asLong());
        assertEquals("Anika", json.get("studentName").asText());
        assertEquals("CSE", json.get("department").asText());
        assertFalse(json.has("email"), "Event payload must not include email/PII");
        assertTrue(json.has("occurredAt"));
    }

    @Test
    void handlesAsyncAndSyncBrokerFailuresWithoutThrowing() {
        @SuppressWarnings("unchecked")
        KafkaTemplate<String, String> template = mock(KafkaTemplate.class);
        CompletableFuture<SendResult<String, String>> failed = new CompletableFuture<>();
        failed.completeExceptionally(new RuntimeException("Broker unavailable"));
        when(template.send(anyString(), anyString(), anyString())).thenReturn(failed);

        StudentEventProducer producer = new StudentEventProducer(template, "student-events");
        assertDoesNotThrow(() -> producer.publishStudentRegistered(new StudentRegisteredDomainEvent(5L, "Test", "IT")));

        when(template.send(anyString(), anyString(), anyString()))
                .thenThrow(new RuntimeException("Connection refused"));
        assertDoesNotThrow(() -> producer.publishStudentRegistered(new StudentRegisteredDomainEvent(6L, "Test2", "IT")));
    }
}
