package com.wtn.monolith.course;

import jakarta.validation.constraints.NotBlank;

public record CourseRequest(
        @NotBlank(message = "Course name is required")
        String courseName
) {
}
