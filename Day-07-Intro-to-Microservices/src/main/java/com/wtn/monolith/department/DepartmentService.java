package com.wtn.monolith.department;

import com.wtn.monolith.common.exception.ConflictException;
import com.wtn.monolith.common.exception.ResourceNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional
    public Department create(DepartmentRequest request) {
        String name = request.departmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new ConflictException("Department already exists: " + name);
        }
        return departmentRepository.save(new Department(null, name));
    }

    @Transactional(readOnly = true)
    public List<Department> findAll() {
        return departmentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Department findById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID " + id));
    }

    @Transactional
    public Department update(Long id, DepartmentRequest request) {
        Department existing = findById(id);
        String name = request.departmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCaseAndDepartmentIdNot(name, id)) {
            throw new ConflictException("Department already exists: " + name);
        }
        existing.setDepartmentName(name);
        return departmentRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Department existing = findById(id);
        departmentRepository.delete(existing);
        departmentRepository.flush();
    }
}
