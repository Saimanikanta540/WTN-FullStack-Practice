package com.wtn.student_managment.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.Map;

@Schema(name = "ApiErrorResponse", description = "Structured error response returned by GlobalExceptionHandler")
public class ApiErrorResponse {

    @Schema(description = "UTC timestamp when the error occurred", example = "2026-12-25T13:30:00Z")
    private String timestamp;

    @Schema(description = "HTTP status code", example = "400")
    private int status;

    @Schema(description = "HTTP status reason phrase", example = "Bad Request")
    private String error;

    @Schema(description = "Human-readable error summary", example = "Validation failed")
    private String message;

    @Schema(description = "Request URI path that triggered the error", example = "/students")
    private String path;

    @Schema(description = "Field-level validation errors (present only for Bean Validation failures)")
    private Map<String, String> fieldErrors;

    public String getTimestamp() {
        return timestamp;
    }

    public int getStatus() {
        return status;
    }

    public String getError() {
        return error;
    }

    public String getMessage() {
        return message;
    }

    public String getPath() {
        return path;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
