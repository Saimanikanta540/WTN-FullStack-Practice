package com.wtn.marksservice.controller;

import com.wtn.marksservice.dto.MarksDetailsResponse;
import com.wtn.marksservice.dto.MarksRequest;
import com.wtn.marksservice.entity.Marks;
import com.wtn.marksservice.service.MarksService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @GetMapping
    public List<Marks> getAllMarks() {
        return marksService.getAllMarks();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable Long id) {
        return marksService.getMarksById(id);
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<MarksDetailsResponse> getMarksDetails(@PathVariable Long id) {
        MarksService.DetailsWithInstance result = marksService.getMarksDetails(id);
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok();
        if (result.studentInstance() != null && !result.studentInstance().isBlank()) {
            builder.header("X-Student-Service-Instance", result.studentInstance());
        }
        return builder.body(result.details());
    }

    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(@PathVariable Long studentId) {
        return marksService.getMarksByStudentId(studentId);
    }

    @GetMapping("/course/{courseId}")
    public List<Marks> getMarksByCourseId(@PathVariable Long courseId) {
        return marksService.getMarksByCourseId(courseId);
    }

    @PostMapping
    public ResponseEntity<Marks> createMarks(@Valid @RequestBody MarksRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(marksService.createMarks(request));
    }

    @PutMapping("/{id}")
    public Marks updateMarks(@PathVariable Long id, @Valid @RequestBody MarksRequest request) {
        return marksService.updateMarks(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMarks(@PathVariable Long id) {
        marksService.deleteMarks(id);
        return ResponseEntity.noContent().build();
    }
}
