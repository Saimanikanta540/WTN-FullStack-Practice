package com.wtn.marksservice.dto;

public record CourseResponse(
        Long courseId,
        String courseName,
        String courseCode,
        String description
) {
}
