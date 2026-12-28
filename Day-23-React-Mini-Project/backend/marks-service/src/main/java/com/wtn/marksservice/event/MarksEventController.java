package com.wtn.marksservice.event;

import com.wtn.marksservice.exception.EventNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Read-only observability endpoints for the temporary in-memory event history.
 * Exposed through API Gateway as /api/marks/events/**.
 */
@Tag(name = "Registration event history", description = "Recent observations in this Marks instance only.")
@RestController
@RequestMapping("/marks/events")
public class MarksEventController {

    public record ApiError(String timestamp, int status, String error, String message,
                           String path, java.util.Map<String, String> fieldErrors) {}

    private final EventHistoryStore historyStore;

    public MarksEventController(EventHistoryStore historyStore) {
        this.historyStore = historyStore;
    }

    @Operation(summary = "Get All Events",
            description = "Get All Events. Recent observations in this Marks instance only.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping
    public List<ConsumedEventRecord> getAllEvents() {
        return historyStore.findAllNewestFirst();
    }

    @Operation(summary = "Get Event By Id",
            description = "Get Event By Id. Recent observations in this Marks instance only.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{eventId}")
    public ConsumedEventRecord getEventById(@Parameter(description = "Registration UUID") @PathVariable String eventId) {
        return historyStore.findByEventId(eventId)
                .orElseThrow(() -> new EventNotFoundException(eventId));
    }

    @Operation(summary = "Get Events By Student Id",
            description = "Get Events By Student Id. Recent observations in this Marks instance only.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/student/{studentId}")
    public List<ConsumedEventRecord> getEventsByStudentId(@Parameter(description = "Positive studentId") @PathVariable Long studentId) {
        return historyStore.findByStudentId(studentId);
    }
}
