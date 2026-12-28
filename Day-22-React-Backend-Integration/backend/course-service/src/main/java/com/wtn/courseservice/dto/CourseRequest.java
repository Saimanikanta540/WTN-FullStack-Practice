package com.wtn.courseservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@io.swagger.v3.oas.annotations.media.Schema(example = "{\"courseName\":\"Distributed Systems\",\"courseCode\":\"D14-CS\",\"description\":\"Service communication\"}")
public record CourseRequest(
        @NotBlank(message = "Course name is required")
        @Size(max = 150, message = "Course name must be at most 150 characters")
        String courseName,

        @NotBlank(message = "Course code is required")
        @Size(max = 32, message = "Course code must be at most 32 characters")
        String courseCode,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description
) {
}
