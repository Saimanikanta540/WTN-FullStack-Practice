package com.wtn.monolith.marks;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Marks Module", description = "Records exam scores and summaries (depends on Student and Course Modules)")
@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @Operation(summary = "Create marks record")
    @PostMapping
    public ResponseEntity<Marks> create(@Valid @RequestBody MarksRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(marksService.create(request));
    }

    @Operation(summary = "List all marks records")
    @GetMapping
    public List<Marks> findAll() {
        return marksService.findAll();
    }

    @Operation(summary = "Get marks record by ID")
    @GetMapping("/{id}")
    public Marks findById(@PathVariable Long id) {
        return marksService.findById(id);
    }

    @Operation(summary = "List marks for a student")
    @GetMapping("/student/{studentId}")
    public List<Marks> findByStudent(@PathVariable Long studentId) {
        return marksService.findByStudentId(studentId);
    }

    @Operation(summary = "Get marks summary for a student")
    @GetMapping("/student/{studentId}/summary")
    public MarksSummary getStudentSummary(@PathVariable Long studentId) {
        return marksService.getStudentSummary(studentId);
    }

    @Operation(summary = "List marks for a course")
    @GetMapping("/course/{courseId}")
    public List<Marks> findByCourse(@PathVariable Long courseId) {
        return marksService.findByCourseId(courseId);
    }

    @Operation(summary = "Update marks record")
    @PutMapping("/{id}")
    public Marks update(@PathVariable Long id, @Valid @RequestBody MarksRequest request) {
        return marksService.update(id, request);
    }

    @Operation(summary = "Delete marks record")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        marksService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
