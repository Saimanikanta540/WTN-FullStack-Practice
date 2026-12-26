package com.wtn.marksservice;

import com.wtn.marksservice.event.ConsumedEventRecord;
import com.wtn.marksservice.event.EventHistoryStore;
import com.wtn.marksservice.event.StudentEventConsumer;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Broker-independent unit tests for StudentEventConsumer and EventHistoryStore.
 */
class StudentEventConsumerTest {

    @Test
    void consumesValidEventAndDetectsDuplicate() {
        EventHistoryStore store = new EventHistoryStore(10);
        StudentEventConsumer consumer = new StudentEventConsumer(store);

        String json = """
                {
                  "eventId": "evt-1001",
                  "eventType": "STUDENT_REGISTERED",
                  "eventVersion": 1,
                  "studentId": 101,
                  "studentName": "Anika",
                  "department": "CSE",
                  "occurredAt": "2026-12-26T15:00:00Z"
                }
                """;

        assertTrue(consumer.processMessage(json, "student-events", 0, 5L));
        assertFalse(consumer.processMessage(json, "student-events", 0, 6L), "Duplicate eventId must be ignored");
        assertEquals(1, store.size());

        ConsumedEventRecord rec = store.findByEventId("evt-1001").orElseThrow();
        assertEquals(101L, rec.studentId());
        assertEquals("Anika", rec.studentName());
        assertEquals("CSE", rec.department());
        assertEquals("student-events", rec.topic());
        assertEquals(0, rec.partition());
        assertEquals(5L, rec.offset());
        assertEquals("PROCESSED", rec.status());

        List<ConsumedEventRecord> byStudent = store.findByStudentId(101L);
        assertEquals(1, byStudent.size());
    }

    @Test
    void ignoresMalformedBlankAndUnsupportedEventsSafely() {
        EventHistoryStore store = new EventHistoryStore(10);
        StudentEventConsumer consumer = new StudentEventConsumer(store);

        assertFalse(consumer.processMessage("", "student-events", 0, 0L));
        assertFalse(consumer.processMessage("{broken-json", "student-events", 0, 1L));
        assertFalse(consumer.processMessage("""
                {"eventId":"evt-x","eventType":"OTHER_EVENT","studentId":1,"studentName":"A","department":"CSE"}
                """, "student-events", 0, 2L));
        assertFalse(consumer.processMessage("""
                {"eventId":"","eventType":"STUDENT_REGISTERED","studentId":1,"studentName":"A","department":"CSE"}
                """, "student-events", 0, 3L));
        assertEquals(0, store.size());
    }

    @Test
    void eventHistoryStoreIsBounded() {
        EventHistoryStore store = new EventHistoryStore(2);
        StudentEventConsumer consumer = new StudentEventConsumer(store);

        for (int i = 1; i <= 3; i++) {
            consumer.processMessage("""
                    {"eventId":"evt-%d","eventType":"STUDENT_REGISTERED","eventVersion":1,"studentId":%d,"studentName":"S%d","department":"CSE","occurredAt":"2026-12-26T15:00:00Z"}
                    """.formatted(i, i, i), "student-events", 0, i);
        }
        assertEquals(2, store.size());
        assertTrue(store.findByEventId("evt-1").isEmpty(), "Oldest event should be evicted");
        assertTrue(store.findByEventId("evt-3").isPresent());
    }
}
