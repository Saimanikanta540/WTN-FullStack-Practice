package com.wtn.studentservice.service;

import com.wtn.studentservice.dto.StudentCourseResponse;
import com.wtn.studentservice.dto.StudentRequest;
import com.wtn.studentservice.entity.Student;
import com.wtn.studentservice.event.StudentRegisteredDomainEvent;
import com.wtn.studentservice.exception.DuplicateStudentException;
import com.wtn.studentservice.exception.StudentNotFoundException;
import com.wtn.studentservice.repository.StudentRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.PageRequest;

@Service
public class StudentService {

    public record StudentPage(List<Student> content, int pageNumber, int pageSize,
                              long totalElements, int totalPages, boolean first, boolean last) {}

    public List<Student> byName(String name) {
        return studentRepository.findByStudentNameContainingIgnoreCase(required(name));
    }

    public List<Student> byDepartment(String department) {
        return studentRepository.findByDepartmentIgnoreCase(required(department));
    }

    private static String required(String value) {
        if (value.isBlank() || value.length() > 255) throw new IllegalArgumentException();
        return value.trim();
    }

    private Sort order(String field, String direction) {
        if (!List.of("studentId", "studentName", "department", "email").contains(field))
            throw new IllegalArgumentException();
        Sort sort = Sort.by(Sort.Direction.fromString(direction), field);
        return field.equals("studentId") ? sort : sort.and(Sort.by("studentId"));
    }

    public List<Student> sorted(String sortBy, String direction) {
        return studentRepository.findAll(order(sortBy, direction));
    }

    public StudentPage page(int page, int size, String sortBy, String direction) {
        if (page < 0 || size < 1 || size > 100 || (long) page * size > Integer.MAX_VALUE)
            throw new IllegalArgumentException();
        var result = studentRepository.findAll(PageRequest.of(page, size, order(sortBy, direction)));
        return new StudentPage(result.getContent(), page, size, result.getTotalElements(),
                result.getTotalPages(), result.isFirst(), result.isLast());
    }

    private final StudentRepository studentRepository;
    private final CourseServiceGateway courseServiceGateway;
    private final ApplicationEventPublisher eventPublisher;

    public StudentService(StudentRepository studentRepository,
                          CourseServiceGateway courseServiceGateway,
                          ApplicationEventPublisher eventPublisher) {
        this.studentRepository = studentRepository;
        this.courseServiceGateway = courseServiceGateway;
        this.eventPublisher = eventPublisher;
    }

    // Intentionally not @Transactional so the DB connection is released before the remote Feign call.
    public StudentCourseResponse getStudentWithCourse(Long studentId, Long courseId) {
        Student student = getStudentById(studentId);
        return courseServiceGateway.fetchCourseForStudent(student, courseId);
    }

    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
    }

    @Transactional
    public Student createStudent(StudentRequest request) {
        String email = request.email().trim();
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateStudentException(email);
        }
        Student student = new Student(
                null,
                request.studentName().trim(),
                request.department().trim(),
                email
        );
        Student saved = studentRepository.save(student);
        eventPublisher.publishEvent(new StudentRegisteredDomainEvent(
                saved.getStudentId(), saved.getStudentName(), saved.getDepartment()));
        return saved;
    }

    @Transactional
    public Student updateStudent(Long id, StudentRequest request) {
        Student existing = getStudentById(id);
        String email = request.email().trim();
        if (studentRepository.existsByEmailIgnoreCaseAndStudentIdNot(email, id)) {
            throw new DuplicateStudentException(email);
        }
        existing.setStudentName(request.studentName().trim());
        existing.setDepartment(request.department().trim());
        existing.setEmail(email);
        return studentRepository.save(existing);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student existing = getStudentById(id);
        studentRepository.delete(existing);
        studentRepository.flush();
    }
}
