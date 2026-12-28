package com.wtn.marksservice;

import com.wtn.marksservice.client.CourseClient;
import com.wtn.marksservice.client.StudentClient;
import com.wtn.marksservice.dto.CourseResponse;
import com.wtn.marksservice.dto.StudentResponse;
import feign.FeignException;
import feign.Request;
import feign.RequestTemplate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Isolated MockMvc + mocked Feign client tests (eureka.client.enabled=false).
 * Live Eureka / OpenFeign / LoadBalancer verification runs separately against real services.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:marksdb_day09_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "eureka.client.enabled=false",
        "spring.kafka.listener.auto-startup=false"
})
@Transactional
class MarksServiceApplicationTests {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @MockitoBean
    private StudentClient studentClient;

    @MockitoBean
    private CourseClient courseClient;

    @Autowired
    private com.wtn.marksservice.event.EventHistoryStore eventHistoryStore;

    @Test
    void eventHistoryEndpointsWork() throws Exception {
        eventHistoryStore.recordIfAbsent(new com.wtn.marksservice.event.ConsumedEventRecord(
                "evt-mvc-1", "STUDENT_REGISTERED", 1, 77L, "Meera", "AI",
                "student-events", 1, 9L, java.time.Instant.now(), "PROCESSED"));

        mockMvc.perform(get("/marks/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].eventId").value("evt-mvc-1"));

        mockMvc.perform(get("/marks/events/evt-mvc-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentId").value(77))
                .andExpect(jsonPath("$.status").value("PROCESSED"));

        mockMvc.perform(get("/marks/events/student/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].eventId").value("evt-mvc-1"));

        mockMvc.perform(get("/marks/events/does-not-exist"))
                .andExpect(status().isNotFound());
    }

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
        when(studentClient.getStudentById(10L)).thenReturn(
                ResponseEntity.ok()
                        .header("X-Service-Instance", "student-service:8081")
                        .body(new StudentResponse(10L, "Anika", "CSE", "anika@example.test")));
        when(courseClient.getCourseById(20L)).thenReturn(
                ResponseEntity.ok(new CourseResponse(20L, "Java Programming", "CS201", "Core Java")));
    }

    private long createMarks(long studentId, long courseId, double score) throws Exception {
        String body = mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"courseId":%d,"marks":%s}
                                """.formatted(studentId, courseId, score)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("marksId").asLong();
    }

    private FeignException feignError(int status, String url) {
        Request req = Request.create(Request.HttpMethod.GET, url, Map.of(), null, StandardCharsets.UTF_8, new RequestTemplate());
        return FeignException.errorStatus("GET", feign.Response.builder()
                .status(status).reason("error").request(req).headers(Map.of()).build());
    }

    @Test
    void crudAndAggregatedDetailsWork() throws Exception {
        long id = createMarks(10L, 20L, 85.0);

        mockMvc.perform(get("/marks/{id}/details", id))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Student-Service-Instance", "student-service:8081"))
                .andExpect(jsonPath("$.marksId").value(id))
                .andExpect(jsonPath("$.marks").value(85.0))
                .andExpect(jsonPath("$.student.studentId").value(10))
                .andExpect(jsonPath("$.student.studentName").value("Anika"))
                .andExpect(jsonPath("$.student.department").value("CSE"))
                .andExpect(jsonPath("$.course.courseId").value(20))
                .andExpect(jsonPath("$.course.courseName").value("Java Programming"));

        mockMvc.perform(get("/marks/student/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/marks/course/20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(put("/marks/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":20,"marks":92.0}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(92.0));

        mockMvc.perform(delete("/marks/{id}", id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/marks/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsNonexistentRemoteStudentAndCourse() throws Exception {
        when(studentClient.getStudentById(999L)).thenThrow(feignError(404, "/students/999"));
        when(courseClient.getCourseById(888L)).thenThrow(feignError(404, "/courses/888"));

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":999,"courseId":20,"marks":80}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with ID 999"));

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":888,"marks":80}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Course not found with ID 888"));
    }

    @Test
    void handlesRemoteServiceUnavailableAs503() throws Exception {
        when(studentClient.getStudentById(500L)).thenThrow(feignError(503, "/students/500"));

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":500,"courseId":20,"marks":80}
                                """))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value("Student Service is currently unavailable"));
    }

    @Test
    void validatesMarksAndMalformedJson() throws Exception {
        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":20,"marks":105}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"marks\": }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }

    @Test
    void marksBoundaryValuesZeroAndHundredAndNegativeRejected() throws Exception {
        createMarks(10L, 20L, 0.0);
        createMarks(10L, 20L, 100.0);

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":20,"marks":-1}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":20,"marks":100.01}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":0,"courseId":20,"marks":50}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentId").exists());
    }

    @Test
    void unsupportedMethodMediaTypeUnknownRouteAndEventErrorFormatHandled() throws Exception {
        mockMvc.perform(delete("/marks"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("plain text"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.status").value(415));

        mockMvc.perform(get("/marks/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter"));

        mockMvc.perform(get("/unknown-marks-route"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        mockMvc.perform(get("/marks/events/missing-evt"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Event not found with ID missing-evt"))
                .andExpect(jsonPath("$.path").value("/marks/events/missing-evt"));
    }
}
