package com.wtn.marksservice.event;

import com.wtn.marksservice.exception.MarksNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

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
    public ResponseEntity<?> getEventById(@PathVariable String eventId) {
        return historyStore.findByEventId(eventId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> {
                    Map<String, Object> body = new LinkedHashMap<>();
                    body.put("timestamp", Instant.now().toString());
                    body.put("status", 404);
                    body.put("error", "Not Found");
                    body.put("message", "Event not found with ID " + eventId);
                    body.put("path", "/marks/events/" + eventId);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
                });
    }

    @GetMapping("/student/{studentId}")
    public List<ConsumedEventRecord> getEventsByStudentId(@PathVariable Long studentId) {
        return historyStore.findByStudentId(studentId);
    }
}
