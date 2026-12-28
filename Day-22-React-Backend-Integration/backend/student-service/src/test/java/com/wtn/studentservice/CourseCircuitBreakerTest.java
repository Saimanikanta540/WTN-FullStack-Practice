package com.wtn.studentservice;

import com.wtn.studentservice.exception.CourseNotFoundException;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Deterministic state-machine test using a real Resilience4J CircuitBreaker instance
 * with a short 250ms OPEN wait duration.
 */
class CourseCircuitBreakerTest {

    private CircuitBreaker createBreaker() {
        CircuitBreakerConfig config = CircuitBreakerConfig.custom()
                .slidingWindowType(CircuitBreakerConfig.SlidingWindowType.COUNT_BASED)
                .slidingWindowSize(5)
                .minimumNumberOfCalls(5)
                .failureRateThreshold(50.0f)
                .waitDurationInOpenState(Duration.ofMillis(250))
                .permittedNumberOfCallsInHalfOpenState(2)
                .automaticTransitionFromOpenToHalfOpenEnabled(true)
                .ignoreExceptions(CourseNotFoundException.class)
                .build();
        return CircuitBreakerRegistry.of(config).circuitBreaker("courseServiceTest");
    }

    @Test
    void fullLifecycleClosedOpenHalfOpenFailedRecoveryThenClosed() throws Exception {
        CircuitBreaker cb = createBreaker();
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());

        // Ignored business exception (404) never trips the circuit
        assertThrows(CourseNotFoundException.class, () -> cb.executeSupplier(() -> {
            throw new CourseNotFoundException(999L);
        }));
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());
        assertEquals(0, cb.getMetrics().getNumberOfFailedCalls());

        // 2 successes + 3 failures = 60% failure rate >= 50% (5 calls) -> OPEN
        cb.executeSupplier(() -> "ok");
        cb.executeSupplier(() -> "ok");
        for (int i = 0; i < 3; i++) {
            assertThrows(RuntimeException.class, () -> cb.executeSupplier(() -> {
                throw new RuntimeException("downstream down");
            }));
        }
        assertEquals(CircuitBreaker.State.OPEN, cb.getState());

        // Calls while OPEN are immediately rejected
        assertThrows(CallNotPermittedException.class, () -> cb.executeSupplier(() -> "blocked"));
        assertEquals(1, cb.getMetrics().getNumberOfNotPermittedCalls());

        // Wait for automatic transition to HALF_OPEN
        Thread.sleep(350);
        assertEquals(CircuitBreaker.State.HALF_OPEN, cb.getState());

        // Failed recovery: 2 failed trial calls -> back to OPEN
        for (int i = 0; i < 2; i++) {
            assertThrows(RuntimeException.class, () -> cb.executeSupplier(() -> {
                throw new RuntimeException("still down");
            }));
        }
        assertEquals(CircuitBreaker.State.OPEN, cb.getState());

        // Wait again for HALF_OPEN, then 2 successful trial calls -> CLOSED
        Thread.sleep(350);
        assertEquals(CircuitBreaker.State.HALF_OPEN, cb.getState());
        assertEquals("ok", cb.executeSupplier(() -> "ok"));
        assertEquals("ok", cb.executeSupplier(() -> "ok"));
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());
    }
}
