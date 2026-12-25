package com.wtn.student_managment;

import com.wtn.student_managment.service.StudentService;
import com.wtn.student_managment.dto.StudentRequest;
import com.wtn.student_managment.exception.*;
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:day04;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.show-sql=false"
})
@Transactional
class StudentManagmentApplicationTests {
    private MockMvc api;

    @Autowired
    jakarta.persistence.EntityManager entities;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        api = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private long create(String path, String json, String key) throws Exception {
        String body = api.perform(post(path).contentType("application/json").content(json))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return new tools.jackson.databind.ObjectMapper().readTree(body).get(key).asLong();
    }

    @Test
    void relationshipsAndQueriesSurviveReload() throws Exception {
        long dept = create("/departments", """
                {"departmentName":"Physics"}
                """, "departmentId");
        long course = create("/courses", """
                {"courseName":"Optics"}
                """, "courseId");
        String student = """
                {"studentName":"%1$s","email":"%1$s@example.test","marks":%2$d,"department":{"departmentId":%3$d},
                 "address":{"city":"Pune"},"courses":[{"courseId":%4$d}]}
                """;
        long id = create("/students", student.formatted("Zoe", 80, dept, course), "studentId");
        create("/students", student.formatted("Asha", 94, dept, course), "studentId");
        entities.flush();
        entities.clear();
        api.perform(get("/students/{id}/address", id)).andExpect(jsonPath("$.city").value("Pune"));
        for (String url : new String[]{"/departments/" + dept + "/students",
                "/students/department/Physics", "/students/jpql/course?courseName=Optics",
                "/students/jpql/marks?minMarks=80"}) {
            api.perform(get(url)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
        }
        api.perform(get("/students/jpql/department?department=Physics&minMarks=80"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].studentName").value("Asha"));
    }

    @Test
    void stablePagesAndNameSort() throws Exception {
        for (String name : new String[]{"Zoe", "Asha", "Ben"}) {
            create("/students", """
                    {"studentName":"%1$s","email":"%1$s@example.test","marks":%2$d}
                    """.formatted(name, name.equals("Ben") ? 95 : 80), "studentId");
        }
        entities.flush();
        entities.clear();
        api.perform(get("/students/paginated?page=1&size=1&sortBy=marks&direction=desc"))
                .andExpect(jsonPath("$.totalPages").value(3))
                .andExpect(jsonPath("$.content[0].studentName").value("Zoe"));
        api.perform(get("/students/sorted?sortBy=studentName"))
                .andExpect(jsonPath("$[0].studentName").value("Asha"));
    }

    @Test
    void rejectsInvalidPagingAndSort() throws Exception {
        for (String query : new String[]{"page=-1", "size=101", "sortBy=unknown", "direction=bad"}) {
            api.perform(get("/students/paginated?" + query)).andExpect(status().isBadRequest());
        }
    }

    @Autowired
    StudentService service;

    @Test
    void serviceRejectsInvalidMarksWithoutMvc() {
        StudentRequest request = new StudentRequest();
        request.setEmail("direct@example.test");
        request.setStudentName("Direct");
        request.setMarks(101.0);
        assertThrows(InvalidMarksException.class, () -> service.createStudent(request));
    }

    @Test
    void missingStudentUsesCustomException() {
        assertThrows(StudentNotFoundException.class, () -> service.getStudentById(-1L));
    }

    @Test
    void acceptsBoundariesAndOnlyRejectsOtherStudentsEmail() throws Exception {
        String first = """
                {"studentName":"Ada","email":"ada@example.test","marks":0}
                """;
        String other = """
                {"studentName":"Ben","email":"ben@example.test","marks":100}
                """;
        long id = create("/students", first, "studentId");
        create("/students", other, "studentId");
        api.perform(put("/students/{id}", id).contentType("application/json").content(first))
                .andExpect(status().isOk());
        api.perform(put("/students/{id}", id).contentType("application/json").content(other))
                .andExpect(status().isConflict())
                .andExpect(result -> assertInstanceOf(DuplicateStudentException.class, result.getResolvedException()));
    }

    @Test
    void reportsAllInvalidFieldsOnPut() throws Exception {
        api.perform(put("/students/1").contentType("application/json").content("""
                {"studentName":"  ","email":"bad","marks":-1}
                """)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.marks").exists())
                .andExpect(jsonPath("$.path").value("/students/1"));
    }

    @Test
    void malformedJsonHasNoTrace() throws Exception {
        api.perform(post("/students").contentType("application/json").content("{"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.trace").doesNotExist())
                .andExpect(jsonPath("$.message").value("Malformed JSON request"));
    }

    @Test
    void unexpectedFailureHidesDetails() {
        var request = new org.springframework.mock.web.MockHttpServletRequest("GET", "/students");
        var response = new GlobalExceptionHandler().unexpected(new RuntimeException("private detail"), request);
        assertEquals(500, response.getStatusCode().value());
        assertFalse(response.getBody().toString().contains("private detail"));
    }
}
