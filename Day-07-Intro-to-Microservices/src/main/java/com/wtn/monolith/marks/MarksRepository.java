package com.wtn.monolith.marks;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MarksRepository extends JpaRepository<Marks, Long> {
    List<Marks> findByStudent_StudentId(Long studentId);
    List<Marks> findByCourse_CourseId(Long courseId);
}
