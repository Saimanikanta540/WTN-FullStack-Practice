package com.wtn.student_managment.controller;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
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
        "spring.datasource.url=jdbc:h2:mem:day05;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false"
})
@Transactional
class StudentControllerIntegrationTest {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @Autowired
    private EntityManager entityManager;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private long createResource(String path, String json, String idField) throws Exception {
        String response = mockMvc.perform(post(path)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return mapper.readTree(response).get(idField).asLong();
    }

    @Test
    @DisplayName("CRUD lifecycle: POST -> GET all -> GET by id -> PUT -> DELETE -> GET 404")
    void fullCrudLifecycle() throws Exception {
        long id = createResource("/students", """
                {"studentName":"Anika","email":"anika@example.test","marks":84}
                """, "studentId");

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(id))
                .andExpect(jsonPath("$[0].studentName").value("Anika"));

        mockMvc.perform(get("/students/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("anika@example.test"))
                .andExpect(jsonPath("$.marks").value(84.0));

        mockMvc.perform(put("/students/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Anika Rao","email":"anika@example.test","marks":92}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentName").value("Anika Rao"))
                .andExpect(jsonPath("$.marks").value(92.0));

        mockMvc.perform(delete("/students/{id}", id))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        mockMvc.perform(get("/students/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Student not found with ID " + id))
                .andExpect(jsonPath("$.path").value("/students/" + id));
    }

    @Test
    @DisplayName("Missing student returns 404 on GET, PUT, and DELETE")
    void missingStudentReturns404() throws Exception {
        mockMvc.perform(get("/students/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with ID 9999"));

        mockMvc.perform(put("/students/9999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Ghost","email":"ghost@example.test","marks":50}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with ID 9999"));

        mockMvc.perform(delete("/students/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found with ID 9999"));
    }

    @Test
    @DisplayName("POST /students rejects invalid payload with fieldErrors")
    void createStudentValidationErrors() throws Exception {
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"   ","email":"not-an-email","marks":120}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.studentName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.marks").exists())
                .andExpect(jsonPath("$.trace").doesNotExist());
    }

    @Test
    @DisplayName("Duplicate email returns 409 on create and update")
    void duplicateEmailReturns409() throws Exception {
        createResource("/students", """
                {"studentName":"One","email":"one@example.test","marks":0}
                """, "studentId");
        long secondId = createResource("/students", """
                {"studentName":"Two","email":"two@example.test","marks":100}
                """, "studentId");

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Dup","email":"ONE@example.test","marks":75}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email is already registered"));

        mockMvc.perform(put("/students/{id}", secondId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentName":"Two","email":"one@example.test","marks":100}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Email is already registered"));
    }

    @Test
    @DisplayName("PATCH /students/{id}/marks accepts valid marks and rejects out-of-range marks")
    void patchMarksEndpoint() throws Exception {
        long id = createResource("/students", """
                {"studentName":"Ravi","email":"ravi@example.test","marks":60}
                """, "studentId");

        mockMvc.perform(patch("/students/{id}/marks", id).param("marks", "85"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(85.0));

        mockMvc.perform(patch("/students/{id}/marks", id).param("marks", "101"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Marks must be between 0 and 100"));
    }

    @Test
    @DisplayName("Malformed JSON and invalid path parameter type return safe 400")
    void malformedJsonAndTypeMismatchReturn400() throws Exception {
        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentName\":\"Broken\",\"marks\":}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"))
                .andExpect(jsonPath("$.trace").doesNotExist());

        mockMvc.perform(get("/students/not-a-number"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter"));
    }

    @Test
    @DisplayName("Filter, pagination, sorting, and JPQL endpoints return expected records")
    void filtersPaginationSortingAndJpqlEndpoints() throws Exception {
        long deptId = createResource("/departments", "{\"departmentName\":\"ECE\"}", "departmentId");
        long courseId = createResource("/courses", "{\"courseName\":\"Networks\"}", "courseId");

        long firstId = createResource("/students", """
                {"studentName":"Zara","email":"zara@example.test","marks":78,
                 "department":{"departmentId":%d},
                 "address":{"city":"Hyderabad"},
                 "courses":[{"courseId":%d}]}
                """.formatted(deptId, courseId), "studentId");

        createResource("/students", """
                {"studentName":"Kiran","email":"kiran@example.test","marks":91,
                 "department":{"departmentId":%d}}
                """.formatted(deptId), "studentId");

        entityManager.flush();
        entityManager.clear();

        mockMvc.perform(get("/students/department/ECE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/students/name/Zara"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(firstId));

        mockMvc.perform(get("/students/marks/80"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].studentName").value("Kiran"));

        mockMvc.perform(get("/students/paginated")
                        .param("page", "0")
                        .param("size", "1")
                        .param("sortBy", "marks")
                        .param("direction", "desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.content[0].studentName").value("Kiran"));

        mockMvc.perform(get("/students/sorted")
                        .param("sortBy", "studentName")
                        .param("direction", "asc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Kiran"));

        mockMvc.perform(get("/students/jpql/course").param("courseName", "Networks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].studentName").value("Zara"));

        mockMvc.perform(get("/students/{id}/address", firstId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.city").value("Hyderabad"));

        mockMvc.perform(get("/students/{id}/courses", firstId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].courseName").value("Networks"));
    }

    @Test
    @DisplayName("Course enrollment and removal endpoints work end-to-end")
    void courseEnrollmentAndRemovalEndpoints() throws Exception {
        long studentId = createResource("/students", """
                {"studentName":"Meera","email":"meera@example.test","marks":80}
                """, "studentId");
        long courseId = createResource("/courses", "{\"courseName\":\"Docker\"}", "courseId");

        mockMvc.perform(post("/students/{studentId}/courses/{courseId}", studentId, courseId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses[0].courseName").value("Docker"));

        mockMvc.perform(delete("/students/{studentId}/courses/{courseId}", studentId, courseId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courses.length()").value(0));
    }
}
