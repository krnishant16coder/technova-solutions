package com.company.agency.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI agencyOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("TechNova Agency API")
                        .version("1.0.0")
                        .description("Public website and administration API for the software development agency platform. "
                                + "Admin endpoints require a bearer access token obtained from POST /api/v1/auth/login.")
                        .contact(new Contact().name("TechNova Solutions")))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme()
                                .name("bearerAuth")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
