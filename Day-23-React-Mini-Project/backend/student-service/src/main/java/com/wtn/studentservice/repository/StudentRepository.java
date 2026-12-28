package com.wtn.studentservice.repository;

import com.wtn.studentservice.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    java.util.List<Student> findByStudentNameContainingIgnoreCase(String name);
    java.util.List<Student> findByDepartmentIgnoreCase(String department);

    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long studentId);
}
