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

@Service
public class StudentService {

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
