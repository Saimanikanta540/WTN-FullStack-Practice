package com.wtn.student_managment.service;

import com.wtn.student_managment.model.Department;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.repository.DepartmentRepository;
import com.wtn.student_managment.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final StudentRepository studentRepository;

    public DepartmentService(DepartmentRepository departmentRepository,
                             StudentRepository studentRepository) {
        this.departmentRepository = departmentRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public Department createDepartment(Department department) {
        if (department.getDepartmentName() == null || department.getDepartmentName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "departmentName is required");
        }
        String trimmedName = department.getDepartmentName().trim();
        if (departmentRepository.findByDepartmentName(trimmedName).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Department already exists: " + trimmedName);
        }
        department.setDepartmentId(null);
        department.setDepartmentName(trimmedName);
        department.getStudents().clear();
        return departmentRepository.save(department);
    }

    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {
        return departmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Department> getDepartmentById(Long id) {
        return departmentRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<List<Student>> getStudentsByDepartmentId(Long id) {
        if (!departmentRepository.existsById(id)) {
            return Optional.empty();
        }
        return Optional.of(studentRepository.findByDepartment_DepartmentId(id));
    }
}
