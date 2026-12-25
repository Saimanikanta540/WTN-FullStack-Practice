package com.wtn.studentservice;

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
        "spring.datasource.url=jdbc:h2:mem:studentdb_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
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

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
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

    @Test
    void crudLifecycleWorks() throws Exception {
        long id = createStudent("Anika", "CSE", "anika@example.test");

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(id));

        mockMvc.perform(get("/students/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("CSE"));

        mockMvc.perform(put("/students/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Anika Rao","department":"AI","email":"anika@example.test"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName").value("Anika Rao"))
                .andExpect(jsonPath("$.department").value("AI"));

        mockMvc.perform(delete("/students/{id}", id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with ID " + id));
    }

    @Test
    void validationAndDuplicateEmailRejected() throws Exception {
        createStudent("Ravi", "ECE", "ravi@example.test");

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
                                {"studentName":"Dup","department":"ECE","email":"RAVI@example.test"}
                                """))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\": }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }

    @Test
    void missingStudentReturns404() throws Exception {
        mockMvc.perform(get("/students/999999")).andExpect(status().isNotFound());
        mockMvc.perform(delete("/students/999999")).andExpect(status().isNotFound());
    }
}
