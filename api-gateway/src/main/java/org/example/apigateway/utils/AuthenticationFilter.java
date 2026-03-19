package org.example.apigateway.utils;

import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;
import lombok.extern.log4j.Log4j2;

import java.util.List;

@Log4j2
@Component
@SuppressWarnings({"rawtypes", "unchecked"})
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.@NonNull Config> {
    private Mono<Void> onForbidden(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN); // Это статус 403
        return exchange.getResponse().setComplete();
    }
    private final JwtUtil jwtUtil;

    private static final List<String> OPEN_API_ENDPOINTS = List.of(
            "/login",
            "/register",
            "/send-otp",
            "/login-page",
            "/register-page",
            "/forgot-password",
            "/reset-password",
            "/request-otp",
            "/v3/api-docs",
            "/refresh",
            "/swagger-ui",
            "/swagger-resources"
    );


    public AuthenticationFilter(JwtUtil jwtUtil) {
        super(Config.class);
        this.jwtUtil = jwtUtil;
    }

    public static class Config { }

    @Override
    public @NonNull GatewayFilter apply(@NonNull Config config) {

        return
                (exchange, chain) -> {

                    // Используем плейсхолдер {} и передаем объект как аргумент
                    log.info("💥 КЛАСС ЗАПУСКАЕТСЯ ИЗ: {}", this.getClass().getProtectionDomain().getCodeSource().getLocation());     ServerHttpRequest request = exchange.getRequest();
            if (request.getMethod().name().equals("OPTIONS")) {
                return

                        chain.filter(exchange);
            }
            String path = request.getURI().getPath();


                    boolean isPublic = OPEN_API_ENDPOINTS.stream()
                            .anyMatch(endpoint -> path.equalsIgnoreCase(endpoint) || path.startsWith(endpoint));
                    if (isPublic) {
                        log.info("🔍 [FILTER CHECK] Начинаем проверку пути: {}", path);

                        return chain.filter(exchange); // пропускаем публичный путь
                    }

            log.warn("🛡️ [FILTER] Запрос защищен, ищем токен для: {}", path);

            // --- ДОБАВЛЯЕМ ЛОГИРОВАНИЕ ВextractToken ---
            String token = extractToken(request);

            if (token == null || token.isEmpty()) {
                log.error("❌ [FILTER] Токен НЕ найден! Отправляем 401 для: {}", path);
                return onError(exchange);
            }

                    try {
                        jwtUtil.validateToken(token);
                        log.info("🔑 [FILTER] Токен валиден для: {}", path);
                        Long userId = jwtUtil.extractUserId(token);
                        String role = jwtUtil.extractClaim(token, claims -> claims.get("role", String.class));
                        if ((path.startsWith("/admin") || path.startsWith("/api/v1/users/admin"))
                                && !"ROLE_ADMIN".equals(role)) {
                            log.error("🚫 [ACCESS DENIED] Юзер {} с ролью {} пытается зайти на {}", userId, role, path);
                            return onForbidden(exchange); // Возвращаем 403 вместо 401
                        }


                        // --- БЕЗОПАСНЫЙ ПОДХОД: Передаем токен, а не userId ---
                        ServerHttpRequest modifiedRequest = exchange.getRequest().mutate()
                                // Передаем исходный токен, который проверили
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                                .header("X-User-Id", String.valueOf(userId))
                                .header("X-User-Role", role)
                                .build();

                        // 🔥 Отправляем модифицированный запрос с заголовком Authorization 🔥
                        return chain.filter(exchange.mutate().request(modifiedRequest).build());
                    } catch (Exception e) {
                        log.error("❌ [FILTER] Ошибка валидации токена: {}. Токен: {}", e.getMessage(), token);
                        return onError(exchange);
                    }
        };
    }

    private @Nullable String extractToken(ServerHttpRequest request) {
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

        // --- ЛОГ ДЛЯ ЗАГОЛОВКА ---
        log.info("🔍 [DEBUG] Заголовок Authorization: {}", authHeader);

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        HttpCookie cookie = request.getCookies().getFirst("jwt");

        // --- ЛОГ ДЛЯ КУКИ ---
        log.info("🔍 [DEBUG] Кука jwt: {}", cookie);

        return (cookie != null) ? cookie.getValue() : null;
    }

    private @NonNull Mono onError(@NonNull ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }
}