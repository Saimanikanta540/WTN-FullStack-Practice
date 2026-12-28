package com.wtn.studentservice.dto;

public record StudentCourseResponse(
        Long studentId,
        String studentName,
        String department,
        String email,
        CourseResponse course,
        boolean courseServiceAvailable,
        boolean fallback,
        String message
) {
}
