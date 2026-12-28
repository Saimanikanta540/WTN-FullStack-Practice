package com.wtn.courseservice.repository;

import com.wtn.courseservice.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByCourseNameIgnoreCase(String courseName);
    boolean existsByCourseNameIgnoreCaseAndCourseIdNot(String courseName, Long courseId);
    boolean existsByCourseCodeIgnoreCase(String courseCode);
    boolean existsByCourseCodeIgnoreCaseAndCourseIdNot(String courseCode, Long courseId);
}
