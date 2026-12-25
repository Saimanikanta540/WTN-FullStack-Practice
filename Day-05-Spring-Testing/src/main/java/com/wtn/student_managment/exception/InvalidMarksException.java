package com.wtn.student_managment.exception;

public class InvalidMarksException extends RuntimeException {
    public InvalidMarksException() {
        super("Marks must be between 0 and 100");
    }
}
