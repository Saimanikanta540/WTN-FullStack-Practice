package com.wtn.marksservice.controller;

import com.wtn.marksservice.dto.MarksDetailsResponse;
import com.wtn.marksservice.dto.MarksRequest;
import com.wtn.marksservice.entity.Marks;
import com.wtn.marksservice.service.MarksService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Marks management", description = "Validate student and course references over OpenFeign.")
@RestController
@RequestMapping("/marks")
public class MarksController {

    public record ApiError(String timestamp, int status, String error, String message,
                           String path, java.util.Map<String, String> fieldErrors) {}

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @Operation(summary = "Get All Marks",
            description = "Get All Marks. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping
    public List<Marks> getAllMarks() {
        return marksService.getAllMarks();
    }

    @Operation(summary = "Get Marks By Id",
            description = "Get Marks By Id. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{id}")
    public Marks getMarksById(@Parameter(description = "Positive id") @PathVariable Long id) {
        return marksService.getMarksById(id);
    }

    @Operation(summary = "Get Marks Details",
            description = "Fetch student and course over Feign and combine with the local mark.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "502", description = "Remote failure",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "503", description = "Dependency unavailable",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{id}/details")
    public ResponseEntity<MarksDetailsResponse> getMarksDetails(@Parameter(description = "Positive id") @PathVariable Long id) {
        MarksService.DetailsWithInstance result = marksService.getMarksDetails(id);
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok();
        if (result.studentInstance() != null && !result.studentInstance().isBlank()) {
            builder.header("X-Student-Service-Instance", result.studentInstance());
        }
        return builder.body(result.details());
    }

    @Operation(summary = "Get Marks By Student Id",
            description = "Get Marks By Student Id. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(@Parameter(description = "Positive studentId") @PathVariable Long studentId) {
        return marksService.getMarksByStudentId(studentId);
    }

    @Operation(summary = "Get Marks By Course Id",
            description = "Get Marks By Course Id. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/course/{courseId}")
    public List<Marks> getMarksByCourseId(@Parameter(description = "Positive courseId") @PathVariable Long courseId) {
        return marksService.getMarksByCourseId(courseId);
    }

    @Operation(summary = "Create Marks",
            description = "Create Marks. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "201", description = "Created", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "409", description = "Conflict",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "415", description = "Unsupported media type",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "502", description = "Remote failure",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "503", description = "Dependency unavailable",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PostMapping
    public ResponseEntity<Marks> createMarks(@Valid @RequestBody MarksRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(marksService.createMarks(request));
    }

    @Operation(summary = "Update Marks",
            description = "Update Marks. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "409", description = "Conflict",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "415", description = "Unsupported media type",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "502", description = "Remote failure",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "503", description = "Dependency unavailable",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PutMapping("/{id}")
    public Marks updateMarks(@Parameter(description = "Positive id") @PathVariable Long id, @Valid @RequestBody MarksRequest request) {
        return marksService.updateMarks(id, request);
    }

    @Operation(summary = "Delete Marks",
            description = "Delete Marks. Validate student and course references over OpenFeign.")
    @ApiResponse(responseCode = "204", description = "Deleted without a body", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMarks(@Parameter(description = "Positive id") @PathVariable Long id) {
        marksService.deleteMarks(id);
        return ResponseEntity.noContent().build();
    }
}
