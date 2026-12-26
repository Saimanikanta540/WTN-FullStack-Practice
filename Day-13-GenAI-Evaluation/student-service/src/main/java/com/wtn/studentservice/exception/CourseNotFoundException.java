package com.wtn.studentservice.exception;

public class CourseNotFoundException extends RuntimeException {
    public CourseNotFoundException(Long courseId) {
        super("Course not found with ID " + courseId);
    }
}
