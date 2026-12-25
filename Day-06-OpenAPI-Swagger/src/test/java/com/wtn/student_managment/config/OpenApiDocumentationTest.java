package com.wtn.student_managment.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:day06;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false"
})
class OpenApiDocumentationTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("OpenAPI spec /v3/api-docs exposes metadata, CRUD operations, and schemas")
    void apiDocsContainAllMetadataPathsAndSchemas() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").exists())
                .andExpect(jsonPath("$.info.title").value("Student Management REST API"))
                .andExpect(jsonPath("$.info.version").value("1.0.0"))
                .andExpect(jsonPath("$.servers[0].url").value("http://localhost:8000"))
                .andExpect(jsonPath("$.paths['/students'].get.summary").value("Get all students"))
                .andExpect(jsonPath("$.paths['/students'].post.responses['201']").exists())
                .andExpect(jsonPath("$.paths['/students'].post.responses['400']").exists())
                .andExpect(jsonPath("$.paths['/students'].post.responses['409']").exists())
                .andExpect(jsonPath("$.paths['/students/{id}'].get.responses['404']").exists())
                .andExpect(jsonPath("$.paths['/students/{id}'].put.responses['200']").exists())
                .andExpect(jsonPath("$.paths['/students/{id}'].delete.responses['204']").exists())
                .andExpect(jsonPath("$.paths['/students/{id}/marks'].patch").exists())
                .andExpect(jsonPath("$.paths['/departments'].get").exists())
                .andExpect(jsonPath("$.paths['/departments'].post").exists())
                .andExpect(jsonPath("$.paths['/courses'].get").exists())
                .andExpect(jsonPath("$.paths['/courses'].post").exists())
                .andExpect(jsonPath("$.components.schemas.Student").exists())
                .andExpect(jsonPath("$.components.schemas.StudentRequest").exists())
                .andExpect(jsonPath("$.components.schemas.Address").exists())
                .andExpect(jsonPath("$.components.schemas.Department").exists())
                .andExpect(jsonPath("$.components.schemas.Course").exists())
                .andExpect(jsonPath("$.components.schemas.ApiErrorResponse").exists());
    }

    @Test
    @DisplayName("Swagger UI endpoint redirects and serves HTML page")
    void swaggerUiIsAccessible() throws Exception {
        mockMvc.perform(get("/swagger-ui.html"))
                .andExpect(status().is3xxRedirection());

        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }
}
