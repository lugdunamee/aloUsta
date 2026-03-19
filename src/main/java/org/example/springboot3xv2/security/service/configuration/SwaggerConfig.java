package org.example.springboot3xv2.security.service.configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .servers(List.of(
                        // Это самое важное: говорим Swagger, что запросы должны идти через Gateway
                        new Server().url("http://localhost:9091/auth").description("Gateway Server"),
                        // Резервный вариант для прямого обращения
                        new Server().url("http://localhost:8080").description("Direct Auth Service")
                ));
    }
}