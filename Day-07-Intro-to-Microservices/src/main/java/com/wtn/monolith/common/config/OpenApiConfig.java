package com.wtn.monolith.common.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI monolithOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Student Management Monolith API (Day 07)")
                        .version("1.0.0")
                        .description("Modular monolithic Spring Boot application containing four domain modules: "
                                + "Department, Course, Student, and Marks."))
                .servers(List.of(new Server().url("http://localhost:8000").description("Local Monolith Server")));
    }
}
