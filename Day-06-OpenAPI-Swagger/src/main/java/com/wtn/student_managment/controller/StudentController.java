package com.wtn.student_managment.controller;

import com.wtn.student_managment.dto.ApiErrorResponse;
import com.wtn.student_managment.dto.StudentRequest;
import com.wtn.student_managment.model.Address;
import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Tag(name = "Students", description = "CRUD, validation, pagination, sorting, JPQL queries, and relationship APIs for students")
@RestController
@RequestMapping("/students")
public class StudentController {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("studentId", "studentName", "email", "marks");

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @Operation(summary = "Get all students", description = "Retrieves the complete list of registered students.")
    @ApiResponse(responseCode = "200", description = "List of students retrieved successfully",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @Operation(summary = "Get student by ID", description = "Retrieves a single student record by its unique ID.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student found",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "400", description = "Invalid student ID format",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudent(
            @Parameter(description = "ID of the student to retrieve", example = "1", required = true)
            @PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @Operation(summary = "Create a new student", description = "Validates and persists a new student. Optionally links an address, department, and courses.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Student created successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "400", description = "Validation failed, invalid marks, or malformed JSON",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Referenced department or course not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Email is already registered",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PostMapping
    public ResponseEntity<Student> createStudent(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.createStudent(request));
    }

    @Operation(summary = "Update an existing student", description = "Updates student details and optional relationships. Omitted relationships remain unchanged.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student updated successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "400", description = "Validation failed or malformed JSON",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Student, department, or course not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Email is already registered by another student",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(
            @Parameter(description = "ID of the student to update", example = "1", required = true)
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    @Operation(summary = "Update student marks", description = "Updates only a student's marks. Marks must be between 0 and 100 inclusive.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Marks updated successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "400", description = "Marks outside allowed range (0–100)",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PatchMapping("/{id}/marks")
    public Student updateMarks(
            @Parameter(description = "ID of the student", example = "1", required = true)
            @PathVariable Long id,
            @Parameter(description = "New marks value (0 to 100)", example = "92.5", required = true)
            @RequestParam Double marks) {
        return studentService.updateMarks(id, marks);
    }

    @Operation(summary = "Delete a student", description = "Detaches shared department/course references and deletes the student along with their address.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Student deleted successfully (no content)"),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(
            @Parameter(description = "ID of the student to delete", example = "1", required = true)
            @PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Find students by department name", description = "Returns students assigned to the specified department name.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/department/{department}")
    public List<Student> getStudentsByDepartment(
            @Parameter(description = "Department name", example = "Computer Science", required = true)
            @PathVariable String department) {
        return studentService.getStudentsByDepartment(department);
    }

    @Operation(summary = "Find students by exact name", description = "Returns students matching the given studentName exactly.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/name/{name}")
    public List<Student> getStudentsByName(
            @Parameter(description = "Exact student name", example = "Anika Rao", required = true)
            @PathVariable String name) {
        return studentService.getStudentsByName(name);
    }

    @Operation(summary = "Find students with marks greater than threshold", description = "Returns students whose marks are strictly greater than the provided value.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/marks/{marks}")
    public List<Student> getStudentsByMarksGreaterThan(
            @Parameter(description = "Minimum exclusive marks threshold", example = "80", required = true)
            @PathVariable Double marks) {
        return studentService.getStudentsByMarksGreaterThan(marks);
    }

    @Operation(summary = "Get paginated students", description = "Returns students page by page with pagination metadata and optional sorting.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Page of students returned"),
            @ApiResponse(responseCode = "400", description = "Invalid page, size, sortBy, or direction parameter",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/paginated")
    public ResponseEntity<?> getStudentsPaginated(
            @Parameter(description = "Zero-based page index", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size (1 to 100)", example = "5")
            @RequestParam(defaultValue = "5") int size,
            @Parameter(description = "Allowed fields: studentId, studentName, email, marks", example = "marks")
            @RequestParam(required = false) String sortBy,
            @Parameter(description = "Sort direction: asc or desc", example = "desc")
            @RequestParam(defaultValue = "asc") String direction) {

        if (page < 0) {
            return badRequest("page must be greater than or equal to 0");
        }
        if (size < 1 || size > 100) {
            return badRequest("size must be between 1 and 100");
        }

        Pageable pageable;
        if (sortBy != null && !sortBy.isBlank()) {
            Sort sort = buildSort(sortBy, direction);
            if (sort == null) {
                return badRequest(buildSortErrorMessage(sortBy, direction));
            }
            pageable = PageRequest.of(page, size, sort);
        } else {
            if (!isValidDirection(direction)) {
                return badRequest("direction must be 'asc' or 'desc'");
            }
            pageable = PageRequest.of(page, size, Sort.by("studentId"));
        }

        Page<Student> studentPage = studentService.getStudentsPaginated(pageable);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("content", studentPage.getContent());
        response.put("pageNumber", studentPage.getNumber());
        response.put("pageSize", studentPage.getSize());
        response.put("totalElements", studentPage.getTotalElements());
        response.put("totalPages", studentPage.getTotalPages());
        response.put("first", studentPage.isFirst());
        response.put("last", studentPage.isLast());

        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Get sorted students", description = "Returns all students sorted by an allowlisted field and direction.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sorted student list returned",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class)))),
            @ApiResponse(responseCode = "400", description = "Invalid sortBy field or direction",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/sorted")
    public ResponseEntity<?> getStudentsSorted(
            @Parameter(description = "Allowed fields: studentId, studentName, email, marks", example = "studentName")
            @RequestParam(defaultValue = "studentName") String sortBy,
            @Parameter(description = "Sort direction: asc or desc", example = "asc")
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = buildSort(sortBy, direction);
        if (sort == null) {
            return badRequest(buildSortErrorMessage(sortBy, direction));
        }
        return ResponseEntity.ok(studentService.getStudentsSorted(sort));
    }

    @Operation(summary = "JPQL: Students with minimum marks", description = "Custom JPQL query returning students with marks >= minMarks.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/jpql/marks")
    public List<Student> getStudentsWithMinMarks(
            @Parameter(description = "Inclusive minimum marks", example = "80", required = true)
            @RequestParam Double minMarks) {
        return studentService.getStudentsWithMinMarks(minMarks);
    }

    @Operation(summary = "JPQL: Students by department and minimum marks", description = "Custom JPQL query returning students in the department with marks > minMarks.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/jpql/department")
    public List<Student> getStudentsByDepartmentAndMinMarks(
            @Parameter(description = "Department name", example = "Computer Science", required = true)
            @RequestParam String department,
            @Parameter(description = "Exclusive minimum marks", example = "75", required = true)
            @RequestParam Double minMarks) {
        return studentService.getStudentsByDepartmentAndMinMarks(department, minMarks);
    }

    @Operation(summary = "JPQL: Students enrolled in a course", description = "Custom JPQL JOIN query returning distinct students enrolled in the named course.")
    @ApiResponse(responseCode = "200", description = "Matching students returned",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Student.class))))
    @GetMapping("/jpql/course")
    public List<Student> getStudentsByCourseName(
            @Parameter(description = "Course name", example = "Spring Boot", required = true)
            @RequestParam String courseName) {
        return studentService.getStudentsByCourseName(courseName);
    }

    @Operation(summary = "Get student address", description = "Retrieves the one-to-one Address assigned to a student.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Address retrieved",
                    content = @Content(schema = @Schema(implementation = Address.class))),
            @ApiResponse(responseCode = "404", description = "Student or address not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/{id}/address")
    public ResponseEntity<Address> getStudentAddress(
            @Parameter(description = "Student ID", example = "1", required = true)
            @PathVariable Long id) {
        return studentService.getStudentAddress(id)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
    }

    @Operation(summary = "Get student courses", description = "Retrieves the set of courses in which the student is enrolled.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Courses retrieved",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = Course.class)))),
            @ApiResponse(responseCode = "404", description = "Student not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @GetMapping("/{id}/courses")
    public ResponseEntity<Set<Course>> getStudentCourses(
            @Parameter(description = "Student ID", example = "1", required = true)
            @PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentCourses(id));
    }

    @Operation(summary = "Enroll student in a course", description = "Adds a course to the student's enrolled courses (idempotent).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student enrolled successfully",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "404", description = "Student or course not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @PostMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Student> enrollStudentInCourse(
            @Parameter(description = "Student ID", example = "1", required = true)
            @PathVariable Long studentId,
            @Parameter(description = "Course ID", example = "1", required = true)
            @PathVariable Long courseId) {
        return ResponseEntity.ok(studentService.enrollStudentInCourse(studentId, courseId));
    }

    @Operation(summary = "Remove student from a course", description = "Unenrolls a student from the specified course.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student removed from course",
                    content = @Content(schema = @Schema(implementation = Student.class))),
            @ApiResponse(responseCode = "404", description = "Student or course not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    @DeleteMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Student> removeStudentFromCourse(
            @Parameter(description = "Student ID", example = "1", required = true)
            @PathVariable Long studentId,
            @Parameter(description = "Course ID", example = "1", required = true)
            @PathVariable Long courseId) {
        return ResponseEntity.ok(studentService.removeStudentFromCourse(studentId, courseId));
    }

    private Sort buildSort(String sortBy, String direction) {
        if (sortBy == null || !ALLOWED_SORT_FIELDS.contains(sortBy)) {
            return null;
        }
        if (!isValidDirection(direction)) {
            return null;
        }
        Sort primary = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        return "studentId".equals(sortBy) ? primary : primary.and(Sort.by("studentId"));
    }

    private boolean isValidDirection(String direction) {
        return "asc".equalsIgnoreCase(direction) || "desc".equalsIgnoreCase(direction);
    }

    private String buildSortErrorMessage(String sortBy, String direction) {
        if (sortBy == null || !ALLOWED_SORT_FIELDS.contains(sortBy)) {
            return "Invalid sortBy field '" + sortBy + "'. Allowed fields: " + ALLOWED_SORT_FIELDS;
        }
        return "Invalid direction '" + direction + "'. Allowed values: asc, desc";
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
