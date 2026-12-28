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
import org.springframework.web.bind.annotation.RequestParam;

@Tag(name = "Student management", description = "Register students and retrieve course information via Eureka.")
@RestController
@RequestMapping("/students")
public class StudentController {

    private static final Logger log = LoggerFactory.getLogger(StudentController.class);

    public record ApiError(String timestamp, int status, String error, String message,
                           String path, java.util.Map<String, String> fieldErrors) {}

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

    @Operation(summary = "Get All Students",
            description = "Get All Students. Register students and retrieve course information via Eureka.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students", instance);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getAllStudents());
    }

    @Operation(summary = "Search By Name",
            description = "Case-insensitive substring in studentName.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/name/{name}")
    public List<Student> searchByName(@Parameter(description = "Part of the student name") @PathVariable String name) {
        return studentService.byName(name);
    }

    @Operation(summary = "Filter By Department",
            description = "Exact department, case-insensitive.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/department/{department}")
    public List<Student> filterByDepartment(@Parameter(description = "Exact department") @PathVariable String department) {
        return studentService.byDepartment(department);
    }

    @Operation(summary = "Page Students",
            description = "Zero-based page with stable studentId tie-break.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/paginated")
    public StudentService.StudentPage pageStudents(
            @Parameter(description = "Page number from 0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size from 1 to 100") @RequestParam(defaultValue = "5") int size,
            @Parameter(description = "studentId, studentName, department or email") @RequestParam(defaultValue = "studentId") String sortBy,
            @Parameter(description = "asc or desc") @RequestParam(defaultValue = "asc") String direction) {
        return studentService.page(page, size, sortBy, direction);
    }

    @Operation(summary = "Sort Students",
            description = "Sort the full student collection by an allowed field.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/sorted")
    public List<Student> sortStudents(
            @Parameter(description = "studentId, studentName, department or email") @RequestParam(defaultValue = "studentName") String sortBy,
            @Parameter(description = "asc or desc") @RequestParam(defaultValue = "asc") String direction) {
        return studentService.sorted(sortBy, direction);
    }

    @Operation(summary = "Get Student By Id",
            description = "Get Student By Id. Register students and retrieve course information via Eureka.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@Parameter(description = "Positive id") @PathVariable Long id) {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students/{}", instance, id);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getStudentById(id));
    }

    @Operation(summary = "Get Student With Course",
            description = "Returns fallback=true and a null course during availability failures. Missing resources remain 404.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{studentId}/course/{courseId}")
    public ResponseEntity<StudentCourseResponse> getStudentWithCourse(
            @Parameter(description = "Positive studentId") @PathVariable Long studentId,
            @Parameter(description = "Positive courseId") @PathVariable Long courseId) {
        String instance = instanceId();
        log.info("[INSTANCE {}] GET /students/{}/course/{}", instance, studentId, courseId);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.getStudentWithCourse(studentId, courseId));
    }

    @Operation(summary = "Create Student",
            description = "Commit the student before publishing StudentRegisteredEvent. Email must be unique.")
    @ApiResponse(responseCode = "201", description = "Created", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "409", description = "Conflict",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "415", description = "Unsupported media type",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PostMapping
    public ResponseEntity<Student> createStudent(@Valid @RequestBody StudentRequest request) {
        String instance = instanceId();
        log.info("[INSTANCE {}] POST /students", instance);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("X-Service-Instance", instance)
                .body(studentService.createStudent(request));
    }

    @Operation(summary = "Update Student",
            description = "Update Student. Register students and retrieve course information via Eureka.")
    @ApiResponse(responseCode = "200", description = "Success", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "409", description = "Conflict",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "415", description = "Unsupported media type",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@Parameter(description = "Positive id") @PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        String instance = instanceId();
        log.info("[INSTANCE {}] PUT /students/{}", instance, id);
        return ResponseEntity.ok()
                .header("X-Service-Instance", instance)
                .body(studentService.updateStudent(id, request));
    }

    @Operation(summary = "Delete Student",
            description = "Delete Student. Register students and retrieve course information via Eureka.")
    @ApiResponse(responseCode = "204", description = "Deleted without a body", useReturnTypeSchema = true)
    @ApiResponse(responseCode = "400", description = "Invalid input",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "404", description = "Resource not found",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@Parameter(description = "Positive id") @PathVariable Long id) {
        String instance = instanceId();
        log.info("[INSTANCE {}] DELETE /students/{}", instance, id);
        studentService.deleteStudent(id);
        return ResponseEntity.noContent()
                .header("X-Service-Instance", instance)
                .build();
    }
}
