package com.wtn.monolith.student;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record StudentRequest(
        @NotBlank(message = "Student name is required")
        String studentName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        String email,

        @NotNull(message = "Marks are required")
        @DecimalMin(value = "0.0", message = "Marks must be at least 0")
        @DecimalMax(value = "100.0", message = "Marks must be at most 100")
        Double marks,

        Long departmentId
) {
}
