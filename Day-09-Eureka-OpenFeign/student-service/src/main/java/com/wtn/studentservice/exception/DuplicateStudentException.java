package com.wtn.studentservice.exception;

public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String email) {
        super("Email is already registered: " + email);
    }
}
