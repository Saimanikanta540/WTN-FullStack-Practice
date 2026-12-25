package com.wtn.monolith;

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
        "spring.datasource.url=jdbc:h2:mem:day07;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false"
})
class MonolithApplicationTests {

    private final ObjectMapper mapper = new ObjectMapper();
    private MockMvc mockMvc;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private long create(String path, String json, String idField) throws Exception {
        String body = mockMvc.perform(post(path)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return mapper.readTree(body).get(idField).asLong();
    }

    @Test
    @DisplayName("Full cross-module flow: Department -> Student -> Course -> Marks -> Summary")
    void fullCrossModuleWorkflow() throws Exception {
        long deptId = create("/departments", """
                {"departmentName":"Computer Science"}
                """, "departmentId");
        long course1 = create("/courses", """
                {"courseName":"Spring Boot"}
                """, "courseId");
        long course2 = create("/courses", """
                {"courseName":"Databases"}
                """, "courseId");
        long studentId = create("/students", """
                {"studentName":"Anika","email":"anika@example.test","marks":88,"departmentId":%d}
                """.formatted(deptId), "studentId");

        mockMvc.perform(get("/students/department/{deptId}", deptId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].studentName").value("Anika"));

        long marks1 = create("/marks", """
                {"studentId":%d,"courseId":%d,"examType":"Final","score":92}
                """.formatted(studentId, course1), "marksId");
        create("/marks", """
                {"studentId":%d,"courseId":%d,"examType":"Final","score":80}
                """.formatted(studentId, course2), "marksId");

        mockMvc.perform(get("/marks/student/{id}", studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/marks/course/{id}", course1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].grade").value("A+"));

        mockMvc.perform(get("/marks/student/{id}/summary", studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subjectsCount").value(2))
                .andExpect(jsonPath("$.totalScore").value(172.0))
                .andExpect(jsonPath("$.averageScore").value(86.0))
                .andExpect(jsonPath("$.overallGrade").value("A"));

        mockMvc.perform(put("/marks/{id}", marks1)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"courseId":%d,"examType":"Retest","score":75}
                                """.formatted(studentId, course1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.examType").value("Retest"))
                .andExpect(jsonPath("$.grade").value("B"));

        // Verify all records were created & summarized, then clean up in dependency order
        mockMvc.perform(delete("/marks/{id}", marks1)).andExpect(status().isNoContent());
        // Deleting a course/department/student still referenced returns 409 Conflict
        mockMvc.perform(delete("/departments/{id}", deptId)).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Deleting a referenced department, course, or student returns 409 Conflict")
    void deleteReferencedRecordsReturns409() throws Exception {
        long deptId = create("/departments", """
                {"departmentName":"ConflictDept"}
                """, "departmentId");
        long courseId = create("/courses", """
                {"courseName":"ConflictCourse"}
                """, "courseId");
        long studentId = create("/students", """
                {"studentName":"ConflictStudent","email":"conflict@example.test","marks":70,"departmentId":%d}
                """.formatted(deptId), "studentId");
        create("/marks", """
                {"studentId":%d,"courseId":%d,"examType":"Quiz","score":70}
                """.formatted(studentId, courseId), "marksId");

        // Each request runs in its own transaction when not wrapped in test @Transactional
        mockMvc.perform(delete("/departments/{id}", deptId)).andExpect(status().isConflict());
        mockMvc.perform(delete("/courses/{id}", courseId)).andExpect(status().isConflict());
        mockMvc.perform(delete("/students/{id}", studentId)).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Department and Course CRUD lifecycle and validation")
    void departmentAndCourseCrud() throws Exception {
        long deptId = create("/departments", """
                {"departmentName":"Electronics"}
                """, "departmentId");
        mockMvc.perform(put("/departments/{id}", deptId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"departmentName":"ECE"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentName").value("ECE"));
        mockMvc.perform(post("/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"departmentName":"ece"}
                                """))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/departments/{id}", deptId)).andExpect(status().isNoContent());
        mockMvc.perform(get("/departments/{id}", deptId)).andExpect(status().isNotFound());

        long courseId = create("/courses", """
                {"courseName":"Java"}
                """, "courseId");
        mockMvc.perform(put("/courses/{id}", courseId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseName":"Core Java"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseName").value("Core Java"));
        mockMvc.perform(delete("/courses/{id}", courseId)).andExpect(status().isNoContent());
        mockMvc.perform(get("/courses/{id}", courseId)).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Marks module rejects missing student/course and invalid score")
    void marksValidationAndNotFound() throws Exception {
        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":999,"courseId":999,"examType":"Midterm","score":85}
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/marks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":1,"courseId":1,"examType":"","score":150}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.examType").exists())
                .andExpect(jsonPath("$.fieldErrors.score").exists());
    }

    @Test
    @DisplayName("OpenAPI docs expose all four module tags")
    void openApiExposesAllModules() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Student Management Monolith API (Day 07)"))
                .andExpect(jsonPath("$.paths['/departments']").exists())
                .andExpect(jsonPath("$.paths['/courses']").exists())
                .andExpect(jsonPath("$.paths['/students']").exists())
                .andExpect(jsonPath("$.paths['/marks']").exists())
                .andExpect(jsonPath("$.paths['/marks/student/{studentId}/summary']").exists());
    }
}
