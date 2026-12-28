package com.wtn.marksservice.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@io.swagger.v3.oas.annotations.media.Schema(example = "{\"studentId\":1,\"courseId\":1,\"marks\":87}")
public record MarksRequest(
        @NotNull(message = "studentId is required")
        @Positive(message = "studentId must be positive")
        Long studentId,

        @NotNull(message = "courseId is required")
        @Positive(message = "courseId must be positive")
        Long courseId,

        @NotNull(message = "marks are required")
        @DecimalMin(value = "0.0", message = "Marks must be at least 0")
        @DecimalMax(value = "100.0", message = "Marks must be at most 100")
        Double marks
) {
}
