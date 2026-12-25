package com.wtn.student_managment.repository;

import com.wtn.student_managment.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long studentId);

    List<Student> findByDepartment_DepartmentName(String departmentName);

    List<Student> findByDepartment_DepartmentId(Long departmentId);

    List<Student> findByCourses_CourseId(Long courseId);

    List<Student> findByStudentName(String studentName);

    List<Student> findByMarksGreaterThan(Double marks);

    @Query("SELECT s FROM Student s WHERE s.marks >= :minMarks")
    List<Student> findStudentsWithMinMarks(@Param("minMarks") Double minMarks);

    @Query("SELECT s FROM Student s WHERE s.department.departmentName = :departmentName AND s.marks > :minMarks")
    List<Student> findStudentsByDepartmentAndMinMarks(
            @Param("departmentName") String departmentName,
            @Param("minMarks") Double minMarks
    );

    @Query("SELECT DISTINCT s FROM Student s JOIN s.courses c WHERE c.courseName = :courseName")
    List<Student> findStudentsByCourseName(@Param("courseName") String courseName);
}
