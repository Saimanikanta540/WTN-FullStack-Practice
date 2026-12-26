package com.wtn.marksservice.event;

import com.wtn.marksservice.exception.EventNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Read-only observability endpoints for the temporary in-memory event history.
 * Exposed through API Gateway as /api/marks/events/**.
 */
@RestController
@RequestMapping("/marks/events")
public class MarksEventController {

    private final EventHistoryStore historyStore;

    public MarksEventController(EventHistoryStore historyStore) {
        this.historyStore = historyStore;
    }

    @GetMapping
    public List<ConsumedEventRecord> getAllEvents() {
        return historyStore.findAllNewestFirst();
    }

    @GetMapping("/{eventId}")
    public ConsumedEventRecord getEventById(@PathVariable String eventId) {
        return historyStore.findByEventId(eventId)
                .orElseThrow(() -> new EventNotFoundException(eventId));
    }

    @GetMapping("/student/{studentId}")
    public List<ConsumedEventRecord> getEventsByStudentId(@PathVariable Long studentId) {
        return historyStore.findByStudentId(studentId);
    }
}
