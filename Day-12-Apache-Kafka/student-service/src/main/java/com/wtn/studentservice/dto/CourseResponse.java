package com.wtn.studentservice.dto;

public record CourseResponse(
        Long courseId,
        String courseName,
        String courseCode,
        String description
) {
}
