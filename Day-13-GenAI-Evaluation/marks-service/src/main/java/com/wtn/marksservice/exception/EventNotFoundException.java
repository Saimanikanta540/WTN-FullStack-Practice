package com.wtn.marksservice.exception;

public class EventNotFoundException extends RuntimeException {
    public EventNotFoundException(String eventId) {
        super("Event not found with ID " + eventId);
    }
}
