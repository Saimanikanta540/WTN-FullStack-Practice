package com.wtn.student_managment.service;

import com.wtn.student_managment.model.Course;
import com.wtn.student_managment.model.Student;
import com.wtn.student_managment.repository.CourseRepository;
import com.wtn.student_managment.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;

    public CourseService(CourseRepository courseRepository,
                         StudentRepository studentRepository) {
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public Course createCourse(Course course) {
        if (course.getCourseName() == null || course.getCourseName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "courseName is required");
        }
        String trimmedName = course.getCourseName().trim();
        if (courseRepository.findByCourseName(trimmedName).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Course already exists: " + trimmedName);
        }
        course.setCourseId(null);
        course.setCourseName(trimmedName);
        course.getStudents().clear();
        return courseRepository.save(course);
    }

    @Transactional(readOnly = true)
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Course> getCourseById(Long id) {
        return courseRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<List<Student>> getStudentsByCourseId(Long id) {
        if (!courseRepository.existsById(id)) {
            return Optional.empty();
        }
        return Optional.of(studentRepository.findByCourses_CourseId(id));
    }
}
