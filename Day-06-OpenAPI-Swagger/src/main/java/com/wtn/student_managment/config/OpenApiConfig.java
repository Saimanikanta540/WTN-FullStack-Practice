package com.wtn.student_managment.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI studentManagementOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Student Management REST API")
                        .version("1.0.0")
                        .description("Day 06 Wipro TalentNext Lab — Spring Boot Student Management API "
                                + "documented with Springdoc OpenAPI 3 and Swagger UI. Covers CRUD operations, "
                                + "pagination, sorting, entity relationships, custom JPQL queries, validation, "
                                + "and global exception handling.")
                        .contact(new Contact()
                                .name("WTN Full-Stack Practice")
                                .email("student@example.test"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8000")
                                .description("Local Development Server")
                ));
    }
}
