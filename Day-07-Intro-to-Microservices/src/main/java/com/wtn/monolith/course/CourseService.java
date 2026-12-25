package com.wtn.monolith.course;

import com.wtn.monolith.common.exception.ConflictException;
import com.wtn.monolith.common.exception.ResourceNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional
    public Course create(CourseRequest request) {
        String name = request.courseName().trim();
        if (courseRepository.existsByCourseNameIgnoreCase(name)) {
            throw new ConflictException("Course already exists: " + name);
        }
        return courseRepository.save(new Course(null, name));
    }

    @Transactional(readOnly = true)
    public List<Course> findAll() {
        return courseRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Course findById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with ID " + id));
    }

    @Transactional
    public Course update(Long id, CourseRequest request) {
        Course existing = findById(id);
        String name = request.courseName().trim();
        if (courseRepository.existsByCourseNameIgnoreCaseAndCourseIdNot(name, id)) {
            throw new ConflictException("Course already exists: " + name);
        }
        existing.setCourseName(name);
        return courseRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        Course existing = findById(id);
        courseRepository.delete(existing);
        courseRepository.flush();
    }
}
