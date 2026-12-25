package com.wtn.monolith.student;

import com.wtn.monolith.common.exception.ConflictException;
import com.wtn.monolith.common.exception.ResourceNotFoundException;
import com.wtn.monolith.department.Department;
import com.wtn.monolith.department.DepartmentService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Student module service.
 * Module dependency: depends on DepartmentService to validate department assignments.
 */
@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentService departmentService;

    public StudentService(StudentRepository studentRepository, DepartmentService departmentService) {
        this.studentRepository = studentRepository;
        this.departmentService = departmentService;
    }

    @Transactional
    public Student create(StudentRequest request) {
        String email = request.email().trim();
        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered: " + email);
        }
        Department department = request.departmentId() != null
                ? departmentService.findById(request.departmentId())
                : null;
        Student student = new Student(null, request.studentName().trim(), email, request.marks(), department);
        return studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public List<Student> findAll() {
        return studentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Student findById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID " + id));
    }

    @Transactional(readOnly = true)
    public List<Student> findByDepartmentId(Long departmentId) {
        departmentService.findById(departmentId);
        return studentRepository.findByDepartment_DepartmentId(departmentId);
    }

    @Transactional
    public Student update(Long id, StudentRequest request) {
        Student existing = findById(id);
        String email = request.email().trim();
        if (studentRepository.existsByEmailIgnoreCaseAndStudentIdNot(email, id)) {
            throw new ConflictException("Email is already registered: " + email);
        }
        existing.setStudentName(request.studentName().trim());
        existing.setEmail(email);
        existing.setMarks(request.marks());
        if (request.departmentId() != null) {
            existing.setDepartment(departmentService.findById(request.departmentId()));
        }
        return studentRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Student existing = findById(id);
        studentRepository.delete(existing);
        studentRepository.flush();
    }
}
