package com.wtn.studentservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@io.swagger.v3.oas.annotations.media.Schema(example = "{\"studentName\":\"Example Student\",\"department\":\"CSE\",\"email\":\"demo@example.test\"}")
public record StudentRequest(
        @NotBlank(message = "Student name is required")
        @Size(max = 255, message = "Student name must be at most 255 characters")
        String studentName,

        @NotBlank(message = "Department is required")
        @Size(max = 255, message = "Department must be at most 255 characters")
        String department,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email must be at most 255 characters")
        String email
) {
}
