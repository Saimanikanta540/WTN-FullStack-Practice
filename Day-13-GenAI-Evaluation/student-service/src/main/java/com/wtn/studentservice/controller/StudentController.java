package com.wtn.studentservice.controller;

import com.wtn.studentservice.dto.StudentCourseResponse;
import com.wtn.studentservice.dto.StudentRequest;
import com.wtn.studentservice.entity.Student;
import com.wtn.studentservice.service.StudentService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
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
@RequestMapping("/students")
public class StudentController {

    private static final Logger log = LoggerFactory.getLogger(StudentController.class);

    private final StudentService studentService;
    private final Environment environment;

    public StudentController(StudentService studentService, Environment environment) {
        this.studentService = studentService;
        this.environment = environment;
    }

    private String instanceId() {
        return "student-service:" + environment.getProperty("local.server.port",
                environment.getProperty("server.port", "8081"));
    }

    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students", instance);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students/{}", instance, id);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getStudentById(id));
    }

    @GetMapping("/{studentId}/course/{courseId}")
    public ResponseEntity<StudentCourseResponse> getStudentWithCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students/{}/course/{}", instance, studentId, courseId);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getStudentWithCourse(studentId, courseId));
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@Valid @RequestBody StudentRequest request) {
        String instance = instanceId();
        log.info("[INSTANCE {}] POST /students", instance);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("X-Service-Instance", instance)
                .body(studentService.createStudent(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        String instance = instanceId();
        log.info("[INSTANCE {}] PUT /students/{}", instance, id);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.updateStudent(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        String instance = instanceId();
        log.info("[INSTANCE {}] DELETE /students/{}", instance, id);
        studentService.deleteStudent(id);
        return ResponseEntity.noContent()
                .header("X-Service-Instance", instance)
                .build();
    }
}
