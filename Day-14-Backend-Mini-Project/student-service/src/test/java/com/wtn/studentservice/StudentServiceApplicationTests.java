package com.wtn.studentservice;

import com.wtn.studentservice.client.CourseClient;
import com.wtn.studentservice.dto.CourseResponse;
import feign.FeignException;
import feign.Request;
import feign.RequestTemplate;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.transaction.TestTransaction;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Isolated MockMvc + real Resilience4J CircuitBreaker + mocked CourseClient tests.
 * Live multi-service verification runs separately against real running microservices.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:studentdb_day11_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "eureka.client.enabled=false"
})
@Transactional
class StudentServiceApplicationTests {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @Autowired
    private CircuitBreakerRegistry circuitBreakerRegistry;

    @MockitoBean
    private CourseClient courseClient;

    @MockitoBean
    private KafkaTemplate<String, String> kafkaTemplate;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
        circuitBreakerRegistry.circuitBreaker("courseService").reset();
    }

    private long createStudent(String name, String dept, String email) throws Exception {
        String body = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"%s","department":"%s","email":"%s"}
                                """.formatted(name, dept, email)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("studentId").asLong();
    }

    private FeignException feignError(int status, String url) {
        Request req = Request.create(Request.HttpMethod.GET, url, Map.of(), null, StandardCharsets.UTF_8, new RequestTemplate());
        return FeignException.errorStatus("GET", feign.Response.builder()
                .status(status).reason("error").request(req).headers(Map.of()).build());
    }

    @Test
    void rollbackSuppressesRegistrationAndOnlyCommitPublishes() throws Exception {
        createStudent("Rollback", "Lab", "rollback@example.test");
        TestTransaction.flagForRollback();
        TestTransaction.end();
        verifyNoInteractions(kafkaTemplate);

        TestTransaction.start();
        when(kafkaTemplate.send(anyString(), anyString(), anyString()))
                .thenReturn(java.util.concurrent.CompletableFuture.completedFuture(null));
        long id = createStudent("Commit", "Lab", "commit@example.test");
        verifyNoInteractions(kafkaTemplate);
        TestTransaction.flagForCommit();
        TestTransaction.end();
        try {
            verify(kafkaTemplate).send(eq("student-events"), eq(String.valueOf(id)), contains("STUDENT_REGISTERED"));
        } finally {
            mockMvc.perform(delete("/students/" + id)).andExpect(status().isNoContent());
        }
    }

    @Test
    void searchAndPagingUseRealRepository() throws Exception {
        createStudent("Demo North", "CSE", "north@example.test");
        createStudent("Demo South", "ECE", "south@example.test");
        mockMvc.perform(get("/students/name/north")).andExpect(jsonPath("$[0].department").value("CSE"));
        mockMvc.perform(get("/students/department/ece")).andExpect(jsonPath("$[0].studentName").value("Demo South"));
        mockMvc.perform(get("/students/sorted?direction=desc")).andExpect(jsonPath("$[0].studentName").value("Demo South"));
        mockMvc.perform(get("/students/paginated?page=1&size=1&sortBy=studentName"))
                .andExpect(jsonPath("$.totalElements").value(2)).andExpect(jsonPath("$.content[0].department").value("ECE"));
        for (String path : java.util.List.of("paginated?size=0", "sorted?sortBy=marks", "paginated?page=-1", "sorted?direction=other"))
            mockMvc.perform(get("/students/" + path)).andExpect(status().isBadRequest());
    }

    @Test
    void crudLifecycleWorks() throws Exception {
        long id = createStudent("Anika", "CSE", "anika@example.test");

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(id));

        mockMvc.perform(put("/students/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Anika Rao","department":"AI","email":"anika@example.test"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("AI"));

        mockMvc.perform(delete("/students/{id}", id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/students/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void studentWithCourseSuccessWhenClosed() throws Exception {
        long studentId = createStudent("Anika", "CSE", "anika-cb@example.test");
        when(courseClient.getCourseById(10L)).thenReturn(
                new CourseResponse(10L, "Java Programming", "CS101", "Core Java"));

        mockMvc.perform(get("/students/{s}/course/{c}", studentId, 10L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentId").value(studentId))
                .andExpect(jsonPath("$.studentName").value("Anika"))
                .andExpect(jsonPath("$.course.courseId").value(10))
                .andExpect(jsonPath("$.course.courseName").value("Java Programming"))
                .andExpect(jsonPath("$.courseServiceAvailable").value(true))
                .andExpect(jsonPath("$.fallback").value(false));

        assertEquals(CircuitBreaker.State.CLOSED,
                circuitBreakerRegistry.circuitBreaker("courseService").getState());
    }

    @Test
    void nonexistentStudentAndCourseReturn404WithoutCountingAsCircuitFailure() throws Exception {
        long studentId = createStudent("Ravi", "ECE", "ravi-cb@example.test");
        when(courseClient.getCourseById(999L)).thenThrow(feignError(404, "/courses/999"));

        // Missing student -> 404 (never invokes CourseClient)
        mockMvc.perform(get("/students/{s}/course/{c}", 999999L, 10L))
                .andExpect(status().isNotFound());

        // 5 course-not-found responses -> still 404 and circuit stays CLOSED
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(get("/students/{s}/course/{c}", studentId, 999L))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.message").value("Course not found with ID 999"));
        }

        CircuitBreaker cb = circuitBreakerRegistry.circuitBreaker("courseService");
        assertEquals(CircuitBreaker.State.CLOSED, cb.getState());
        assertEquals(0, cb.getMetrics().getNumberOfFailedCalls());
    }

    @Test
    void courseFailureTriggersFallbackAndOpensCircuit() throws Exception {
        long studentId = createStudent("Meera", "CSE", "meera-cb@example.test");
        when(courseClient.getCourseById(20L)).thenThrow(feignError(503, "/courses/20"));

        // 5 failed calls satisfy slidingWindowSize=5, minimumNumberOfCalls=5, failureRate=100%>=50%
        for (int i = 0; i < 5; i++) {
            mockMvc.perform(get("/students/{s}/course/{c}", studentId, 20L))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.studentId").value(studentId))
                    .andExpect(jsonPath("$.course").isEmpty())
                    .andExpect(jsonPath("$.courseServiceAvailable").value(false))
                    .andExpect(jsonPath("$.fallback").value(true));
        }

        CircuitBreaker cb = circuitBreakerRegistry.circuitBreaker("courseService");
        assertEquals(CircuitBreaker.State.OPEN, cb.getState());

        // 6th call must be rejected by circuit breaker WITHOUT invoking CourseClient again
        clearInvocations(courseClient);
        mockMvc.perform(get("/students/{s}/course/{c}", studentId, 20L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fallback").value(true))
                .andExpect(jsonPath("$.courseServiceAvailable").value(false));

        verifyNoInteractions(courseClient);
        assertEquals(1, cb.getMetrics().getNumberOfNotPermittedCalls());
    }

    @Test
    void validationAndDuplicateEmailRejected() throws Exception {
        createStudent("Kiran", "IT", "kiran@example.test");
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":" ","department":"","email":"bad"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentName").exists())
                .andExpect(jsonPath("$.fieldErrors.department").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists());

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Dup","department":"IT","email":"KIRAN@example.test"}
                                """))
                .andExpect(status().isConflict());

        // Invalid / duplicate / rolled-back transaction must NEVER publish to Kafka
        verifyNoInteractions(kafkaTemplate);
    }

    @Test
    void unsupportedMethodMediaTypeAndUnknownRouteHandledProperly() throws Exception {
        mockMvc.perform(delete("/students"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        mockMvc.perform(post("/students")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("not json"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.status").value(415));

        mockMvc.perform(get("/unknown-student-route"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void deleteNonexistentTypeMismatchAndMalformedJsonHandled() throws Exception {
        mockMvc.perform(delete("/students/999999"))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/students/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter"));

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\": }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }
}
