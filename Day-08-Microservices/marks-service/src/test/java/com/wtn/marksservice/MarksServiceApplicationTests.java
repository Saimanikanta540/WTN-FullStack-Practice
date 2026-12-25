package com.wtn.marksservice;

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
        "spring.datasource.url=jdbc:h2:mem:marksdb_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false"
})
@Transactional
class MarksServiceApplicationTests {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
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

    @Test
    void crudAndFilterEndpointsWork() throws Exception {
        long id1 = createMarks(10L, 20L, 85.0);
        createMarks(10L, 21L, 95.0);

        mockMvc.perform(get("/marks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/marks/{id}", id1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(85.0));

        mockMvc.perform(get("/marks/student/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/marks/course/20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(put("/marks/{id}", id1)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":10,"courseId":20,"marks":91.5}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(91.5));

        mockMvc.perform(delete("/marks/{id}", id1))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/marks/{id}", id1))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Marks record not found with ID " + id1));
    }

    @Test
    void validatesMarksRangeAndRequiredFields() throws Exception {
        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":1,"courseId":1,"marks":101}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":1,"courseId":1,"marks":-5}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentId").exists())
                .andExpect(jsonPath("$.fieldErrors.courseId").exists())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"marks\": }"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));

        // Boundary values 0 and 100 accepted
        createMarks(100L, 200L, 0.0);
        createMarks(100L, 201L, 100.0);
    }

    @Test
    void missingMarksReturns404() throws Exception {
        mockMvc.perform(get("/marks/999999")).andExpect(status().isNotFound());
        mockMvc.perform(delete("/marks/999999")).andExpect(status().isNotFound());
    }
}
