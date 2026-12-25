package com.wtn.student_managment;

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
    "spring.datasource.url=jdbc:h2:mem:day03;MODE=MySQL;DB_CLOSE_DELAY=-1",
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
                {"studentName":"%s","marks":%d,"department":{"departmentId":%d},
                 "address":{"city":"Pune"},"courses":[{"courseId":%d}]}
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
                    {"studentName":"%s","marks":%d}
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
}
