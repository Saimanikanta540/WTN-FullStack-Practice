package com.wtn.monolith.department;

import jakarta.validation.constraints.NotBlank;

public record DepartmentRequest(
        @NotBlank(message = "Department name is required")
        String departmentName
) {
}
