package com.wtn.marksservice.exception;

public class MarksNotFoundException extends RuntimeException {
    public MarksNotFoundException(Long id) {
        super("Marks record not found with ID " + id);
    }
}
