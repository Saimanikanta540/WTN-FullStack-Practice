package com.wtn.courseservice.service;

import com.wtn.courseservice.dto.CourseRequest;
import com.wtn.courseservice.entity.Course;
import com.wtn.courseservice.exception.CourseNotFoundException;
import com.wtn.courseservice.exception.DuplicateCourseException;
import com.wtn.courseservice.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new CourseNotFoundException(id));
    }

    @Transactional
    public Course createCourse(CourseRequest request) {
        String name = request.courseName().trim();
        String code = request.courseCode().trim().toUpperCase();
        String description = request.description() != null ? request.description().trim() : null;
        if (courseRepository.existsByCourseNameIgnoreCase(name)) {
            throw new DuplicateCourseException("Course already exists with name: " + name);
        }
        if (courseRepository.existsByCourseCodeIgnoreCase(code)) {
            throw new DuplicateCourseException("Course already exists with code: " + code);
        }
        return courseRepository.save(new Course(null, name, code, description));
    }

    @Transactional
    public Course updateCourse(Long id, CourseRequest request) {
        Course existing = getCourseById(id);
        String name = request.courseName().trim();
        String code = request.courseCode().trim().toUpperCase();
        String description = request.description() != null ? request.description().trim() : null;
        if (courseRepository.existsByCourseNameIgnoreCaseAndCourseIdNot(name, id)) {
            throw new DuplicateCourseException("Course already exists with name: " + name);
        }
        if (courseRepository.existsByCourseCodeIgnoreCaseAndCourseIdNot(code, id)) {
            throw new DuplicateCourseException("Course already exists with code: " + code);
        }
        existing.setCourseName(name);
        existing.setCourseCode(code);
        existing.setDescription(description);
        return courseRepository.save(existing);
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course existing = getCourseById(id);
        courseRepository.delete(existing);
        courseRepository.flush();
    }
}
