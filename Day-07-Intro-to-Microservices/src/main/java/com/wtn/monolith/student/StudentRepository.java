package com.wtn.monolith.student;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long studentId);
    List<Student> findByDepartment_DepartmentId(Long departmentId);
}
