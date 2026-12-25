package com.wtn.student_managment.controller;

import com.wtn.student_managment.dto.StudentRequest;
import com.wtn.student_managment.model.Address;
import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.service.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.server.ResponseStatusException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/students")
public class StudentController {

    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of("studentId", "studentName", "email", "marks");

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudent(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.createStudent(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id,
                                                 @Valid @RequestBody StudentRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    @PatchMapping("/{id}/marks")
    public Student updateMarks(@PathVariable Long id, @RequestParam Double marks) {
        return studentService.updateMarks(id, marks);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/department/{department}")
    public List<Student> getStudentsByDepartment(@PathVariable String department) {
        return studentService.getStudentsByDepartment(department);
    }

    @GetMapping("/name/{name}")
    public List<Student> getStudentsByName(@PathVariable String name) {
        return studentService.getStudentsByName(name);
    }

    @GetMapping("/marks/{marks}")
    public List<Student> getStudentsByMarksGreaterThan(@PathVariable Double marks) {
        return studentService.getStudentsByMarksGreaterThan(marks);
    }

    @GetMapping("/paginated")
    public ResponseEntity<?> getStudentsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(required = false) String sortBy,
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

    @GetMapping("/sorted")
    public ResponseEntity<?> getStudentsSorted(
            @RequestParam(defaultValue = "studentName") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = buildSort(sortBy, direction);
        if (sort == null) {
            return badRequest(buildSortErrorMessage(sortBy, direction));
        }
        return ResponseEntity.ok(studentService.getStudentsSorted(sort));
    }

    @GetMapping("/jpql/marks")
    public List<Student> getStudentsWithMinMarks(@RequestParam Double minMarks) {
        return studentService.getStudentsWithMinMarks(minMarks);
    }

    @GetMapping("/jpql/department")
    public List<Student> getStudentsByDepartmentAndMinMarks(
            @RequestParam String department,
            @RequestParam Double minMarks) {
        return studentService.getStudentsByDepartmentAndMinMarks(department, minMarks);
    }

    @GetMapping("/jpql/course")
    public List<Student> getStudentsByCourseName(@RequestParam String courseName) {
        return studentService.getStudentsByCourseName(courseName);
    }

    @GetMapping("/{id}/address")
    public ResponseEntity<Address> getStudentAddress(@PathVariable Long id) {
        return studentService.getStudentAddress(id)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
    }

    @GetMapping("/{id}/courses")
    public ResponseEntity<Set<Course>> getStudentCourses(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentCourses(id));
    }

    @PostMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Student> enrollStudentInCourse(@PathVariable Long studentId,
                                                         @PathVariable Long courseId) {
        return ResponseEntity.ok(studentService.enrollStudentInCourse(studentId, courseId));
    }

    @DeleteMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<Student> removeStudentFromCourse(@PathVariable Long studentId,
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
