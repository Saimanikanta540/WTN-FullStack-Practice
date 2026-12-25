package com.wtn.monolith.marks;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MarksRequest(
        @NotNull(message = "studentId is required")
        Long studentId,

        @NotNull(message = "courseId is required")
        Long courseId,

        @NotBlank(message = "examType is required")
        String examType,

        @NotNull(message = "score is required")
        @DecimalMin(value = "0.0", message = "score must be at least 0")
        @DecimalMax(value = "100.0", message = "score must be at most 100")
        Double score
) {
}
