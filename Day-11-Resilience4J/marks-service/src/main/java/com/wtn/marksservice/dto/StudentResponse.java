package com.wtn.marksservice.dto;

public record StudentResponse(
        Long studentId,
        String studentName,
        String department,
        String email
) {
}
