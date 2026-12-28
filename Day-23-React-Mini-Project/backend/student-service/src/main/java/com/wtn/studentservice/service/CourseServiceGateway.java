package com.wtn.studentservice.service;

import com.wtn.studentservice.client.CourseClient;
import com.wtn.studentservice.dto.CourseResponse;
import com.wtn.studentservice.dto.StudentCourseResponse;
import com.wtn.studentservice.entity.Student;
import com.wtn.studentservice.exception.CourseNotFoundException;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Dedicated Spring bean wrapping CourseClient so @CircuitBreaker AOP proxying
 * is always invoked externally (no self-invocation bypass).
 */
@Service
public class CourseServiceGateway {

    private static final Logger log = LoggerFactory.getLogger(CourseServiceGateway.class);

    private final CourseClient courseClient;

    public CourseServiceGateway(CourseClient courseClient) {
        this.courseClient = courseClient;
    }

    @CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")
    public StudentCourseResponse fetchCourseForStudent(Student student, Long courseId) {
        try {
            CourseResponse course = courseClient.getCourseById(courseId);
            if (course == null) {
                throw new CourseNotFoundException(courseId);
            }
            return new StudentCourseResponse(
                    student.getStudentId(),
                    student.getStudentName(),
                    student.getDepartment(),
                    student.getEmail(),
                    course,
                    true,
                    false,
                    "Course details retrieved successfully"
            );
        } catch (FeignException.NotFound ex) {
            throw new CourseNotFoundException(courseId);
        }
    }

    // Preserve HTTP 404 for nonexistent courses instead of returning a fallback response.
    public StudentCourseResponse courseFallback(Student student, Long courseId, CourseNotFoundException ex) {
        throw ex;
    }

    public StudentCourseResponse courseFallback(Student student, Long courseId, CallNotPermittedException ex) {
        log.warn("[FALLBACK courseService] circuit OPEN — rejecting call for studentId={} courseId={}",
                student.getStudentId(), courseId);
        return degradedResponse(student);
    }

    public StudentCourseResponse courseFallback(Student student, Long courseId, FeignException ex) {
        log.warn("[FALLBACK courseService] downstream failure ({}) for studentId={} courseId={}",
                ex.getClass().getSimpleName(), student.getStudentId(), courseId);
        return degradedResponse(student);
    }

    private StudentCourseResponse degradedResponse(Student student) {
        return new StudentCourseResponse(
                student.getStudentId(),
                student.getStudentName(),
                student.getDepartment(),
                student.getEmail(),
                null,
                false,
                true,
                "Course Service is temporarily unavailable. Please try again later."
        );
    }
}
