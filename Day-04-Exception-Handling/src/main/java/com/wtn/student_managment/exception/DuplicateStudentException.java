package com.wtn.student_managment.exception;

public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException() {
        super("Email is already registered");
    }
}
