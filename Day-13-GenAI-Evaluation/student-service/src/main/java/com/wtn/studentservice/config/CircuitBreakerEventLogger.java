package com.wtn.studentservice.config;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class CircuitBreakerEventLogger {

    private static final Logger log = LoggerFactory.getLogger(CircuitBreakerEventLogger.class);
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    public CircuitBreakerEventLogger(CircuitBreakerRegistry circuitBreakerRegistry) {
        this.circuitBreakerRegistry = circuitBreakerRegistry;
    }

    @PostConstruct
    public void registerListeners() {
        CircuitBreaker cb = circuitBreakerRegistry.circuitBreaker("courseService");
        cb.getEventPublisher()
                .onStateTransition(event -> log.warn(
                        "[CIRCUIT-BREAKER courseService] state transition: {} -> {} at {}",
                        event.getStateTransition().getFromState(),
                        event.getStateTransition().getToState(),
                        event.getCreationTime()))
                .onCallNotPermitted(event -> log.warn(
                        "[CIRCUIT-BREAKER courseService] call NOT PERMITTED (state={}) at {}",
                        cb.getState(),
                        event.getCreationTime()))
                .onError(event -> log.warn(
                        "[CIRCUIT-BREAKER courseService] recorded error: {} (state={})",
                        event.getThrowable().getClass().getSimpleName(),
                        cb.getState()));
    }
}
