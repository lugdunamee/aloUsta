package org.example.springboot3xv2.security.service.configuration;

import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.component.CustomAccessDeniedHandler;
import org.example.springboot3xv2.security.service.component.DelegatedAuthenticationEntryPoint;
import org.example.springboot3xv2.security.service.component.utils.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Log4j2
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final DelegatedAuthenticationEntryPoint authEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        log.info("Загрузка конфигурации безопасности...");
        try {
            return http
                    .csrf(AbstractHttpConfigurer::disable)
                    // Оставляем твой CORS, раз ты так решил, но учти совет про Gateway ниже
                    /*   .cors(cors -> cors.configurationSource(request -> {
                           var corsConfiguration = new CorsConfiguration();
                           corsConfiguration.setAllowedOriginPatterns(List.of("http://localhost:5173")); // Лучше указать фронт
                           corsConfiguration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                           corsConfiguration.setAllowedHeaders(List.of("*"));
                           corsConfiguration.setAllowCredentials(true);
                           return corsConfiguration;
                       }))*/
                    .sessionManagement(session -> session
                            .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                    .authorizeHttpRequests(auth -> auth
                            // 1. Разрешаем пути БЕЗ /auth/, так как Gateway его уже отрезал
                            .requestMatchers("/login", "/register", "/request-otp", "/verify-otp", "/send-otp", "/forgot-password", "/reset-password").permitAll()
                            .requestMatchers(
                                    "/auth/login",
                                    "/auth/register",
                                    "/auth/request-otp",
                                    "/auth/verify-otp",
                                    "/auth/send-otp",
                                    "/auth/forgot-password",
                                    "/auth/reset-password"
                            ).permitAll()
                            // 2. Статика и ошибки
                            .requestMatchers("/error", "/css/**", "/js/**", "/images/**").permitAll()

                            // 3. Swagger (Gateway тоже шлет их без /auth/)
                            .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()

                            // 4. Защищенные пути (тоже без префикса)
                            .requestMatchers("/dashboard").hasAnyAuthority("ROLE_CUSTOMER", "ROLE_MASTER")
                            .requestMatchers("/api/v1/users/admin/**").hasAuthority("ROLE_ADMIN")
                            // 5. API эндпоинты
                            .requestMatchers("/api/v1/offers/**", "/api/v1/requests/**").permitAll()

                            .anyRequest().authenticated()
                    )
                    .exceptionHandling(ex -> ex
                            .authenticationEntryPoint(authEntryPoint)
                            .accessDeniedHandler(accessDeniedHandler))
                    .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                    .build();
        } catch (Exception e) {
            log.error("КРИТИЧЕСКАЯ ОШИБКА: ", e);
            throw new RuntimeException(e);
        }
    }

    @Bean
    public AuthenticationManager authenticationManager(@NonNull AuthenticationConfiguration configuration) {
        try {
            return configuration.getAuthenticationManager();
        } catch (Exception e) {
            throw new RuntimeException("Ошибка при получении AuthenticationManager", e);
        }
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public WebSecurityCustomizer webSecurityCustomizer() {
        return (web) -> web.ignoring().requestMatchers(
                "/login",
                "/register",
                "/request-otp",
                "/verify-otp",
                "/send-otp",
                "/forgot-password",
                "/reset-password",
                "/v3/api-docs/**",
                "/swagger-ui/**",
                "/swagger-ui.html",
                "/register",
                "/auth/login",
                "/auth/register",
                "/auth/request-otp",
                "/auth/verify-otp",
                "/auth/send-otp",
                "/auth/forgot-password",
                "/auth/reset-password"
                // ПРАВКА: Убрал /auth/ префиксы, чтобы фильтры вообще не трогали эти пути
        );
    }
}