package org.example.apigateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.List;
@Order(Ordered.HIGHEST_PRECEDENCE)
@Configuration
public class CorsConfig {

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // Разрешаем фронтенд
        config.setAllowedOrigins(List.of("http://localhost:5173"));

        // Разрешаем все методы и заголовки
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));

        // Разрешаем креды (cookies, auth headers)
        config.setAllowCredentials(true);

        // Устанавливаем время кэширования preflight запроса
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // Применяем ко всем путям
        source.registerCorsConfiguration("/**", config);

        return new CorsWebFilter(source);
    }
}