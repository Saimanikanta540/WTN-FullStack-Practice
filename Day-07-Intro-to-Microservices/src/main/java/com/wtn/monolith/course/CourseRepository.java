package com.wtn.monolith.course;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByCourseNameIgnoreCase(String courseName);
    boolean existsByCourseNameIgnoreCase(String courseName);
    boolean existsByCourseNameIgnoreCaseAndCourseIdNot(String courseName, Long courseId);
}
