package com.wtn.courseservice;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:coursedb_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "eureka.client.enabled=false"
})
@Transactional
class CourseServiceApplicationTests {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private long createCourse(String name, String code, String desc) throws Exception {
        String body = mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":"%s","courseCode":"%s","description":"%s"}
                                """.formatted(name, code, desc)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("courseId").asLong();
    }

    @Test
    void crudLifecycleWorks() throws Exception {
        long id = createCourse("Spring Boot", "cs301", "Microservices basics");

        mockMvc.perform(get("/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].courseCode").value("CS301"));

        mockMvc.perform(get("/courses/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseName").value("Spring Boot"));

        mockMvc.perform(put("/courses/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":"Spring Boot 4","courseCode":"CS301","description":"Updated"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseName").value("Spring Boot 4"))
                .andExpect(jsonPath("$.description").value("Updated"));

        mockMvc.perform(delete("/courses/{id}", id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/courses/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Course not found with ID " + id));
    }

    @Test
    void validationAndDuplicatesRejected() throws Exception {
        createCourse("Databases", "CS201", "Relational databases");

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":" ","courseCode":""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.courseName").exists())
                .andExpect(jsonPath("$.fieldErrors.courseCode").exists());

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":"SQL","courseCode":"cs201","description":"Duplicate code"}
                                """))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":"databases","courseCode":"CS999","description":"Duplicate name"}
                                """))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseName\": }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }

    @Test
    void missingCourseReturns404() throws Exception {
        mockMvc.perform(get("/courses/999999")).andExpect(status().isNotFound());
        mockMvc.perform(delete("/courses/999999")).andExpect(status().isNotFound());
    }

    @Test
    void unsupportedMethodMediaTypeAndUnknownRouteHandledProperly() throws Exception {
        mockMvc.perform(delete("/courses"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        mockMvc.perform(post("/courses")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("plain text"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.status").value(415));

        mockMvc.perform(get("/courses/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter"));

        mockMvc.perform(get("/unknown-course-route"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
