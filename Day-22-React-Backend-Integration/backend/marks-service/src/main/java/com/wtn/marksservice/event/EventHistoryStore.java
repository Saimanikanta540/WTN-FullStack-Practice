package com.wtn.marksservice.event;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Bounded, thread-safe in-memory store for demonstration observability and
 * duplicate eventId detection. Resets when Marks Service restarts.
 */
@Component
public class EventHistoryStore {

    private final int maxSize;
    private final LinkedHashMap<String, ConsumedEventRecord> eventsById;

    public EventHistoryStore(@Value("${app.kafka.event-history.max-size:200}") int maxSize) {
        this.maxSize = Math.max(1, maxSize);
        this.eventsById = new LinkedHashMap<>() {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, ConsumedEventRecord> eldest) {
                return size() > EventHistoryStore.this.maxSize;
            }
        };
    }

    /**
     * Records the event if its eventId has not been seen before.
     * Returns true if newly recorded, false if detected as a duplicate.
     */
    public synchronized boolean recordIfAbsent(ConsumedEventRecord record) {
        if (eventsById.containsKey(record.eventId())) {
            return false;
        }
        eventsById.put(record.eventId(), record);
        return true;
    }

    public synchronized List<ConsumedEventRecord> findAllNewestFirst() {
        List<ConsumedEventRecord> list = new ArrayList<>(eventsById.values());
        Collections.reverse(list);
        return list;
    }

    public synchronized Optional<ConsumedEventRecord> findByEventId(String eventId) {
        return Optional.ofNullable(eventsById.get(eventId));
    }

    public synchronized List<ConsumedEventRecord> findByStudentId(Long studentId) {
        List<ConsumedEventRecord> matches = new ArrayList<>();
        for (ConsumedEventRecord record : eventsById.values()) {
            if (studentId != null && studentId.equals(record.studentId())) {
                matches.add(record);
            }
        }
        Collections.reverse(matches);
        return matches;
    }

    public synchronized int size() {
        return eventsById.size();
    }
}
