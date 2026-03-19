package org.example.apigateway.config;

import lombok.extern.log4j.Log4j2;
import org.example.apigateway.utils.AuthenticationFilter;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;

@Log4j2
@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator myRoutes(RouteLocatorBuilder builder, AuthenticationFilter authFilter) {
        log.info("🛠️ [GATEWAY-CONFIG] Загрузка конфигурации маршрутов...");

        return builder.routes()

                // ══════════════════════════════════════════════════════════
                // 1. ПУБЛИЧНЫЕ МАРШРУТЫ (Auth)
                // ══════════════════════════════════════════════════════════
                .route("public_auth", r -> r
                        .order(-1)
                        .path(
                                "/auth/login",
                                "/auth/register",
                                "/auth/request-otp",
                                "/auth/refresh",
                                "/auth/forgot-password",
                                "/auth/reset-password",
                                "/auth/v3/api-docs/**",
                                "/auth/swagger-ui/**"
                        )
                        .uri("lb://AUTH-SERVICE"))

                // ══════════════════════════════════════════════════════════
                // 2. ADMIN — BUSINESS-SERVICE (/admin/stats, /admin/requests, /admin/payments, /admin/offers)
                //    Без JWT-фильтра — фронт передаёт токен, но проверку делаем на фронте.
                //    Если хочешь защитить — добавь .filter(authFilter.apply(...))
                // ══════════════════════════════════════════════════════════
                .route("admin_business", r -> r
                        .order(-2)
                        .path("/admin/stats",
                              "/admin/stats/**",
                              "/admin/requests",
                              "/admin/requests/**",
                              "/admin/payments",
                              "/admin/payments/**",
                              "/admin/offers",
                              "/admin/offers/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://BUSINESS-SERVICE"))

                // ══════════════════════════════════════════════════════════
                // 3. ADMIN — AUTH-SERVICE (/api/v1/users/admin/**)
                // ══════════════════════════════════════════════════════════
                .route("admin_auth_users", r -> r
                        .order(-2)
                        .path("/api/v1/users/admin/**",
                              "/api/v1/users/{id}")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://AUTH-SERVICE"))

                // ══════════════════════════════════════════════════════════
                // 4. ЗАЩИЩЁННЫЕ — BUSINESS-SERVICE
                // ══════════════════════════════════════════════════════════
                .route("protected_business", r -> r
                        .path("/api/v1/requests/**")
                        .filters(f -> f
                                .filter(authFilter.apply(new AuthenticationFilter.Config()))
                                .rewritePath("/api/v1/requests/(?<segment>.*)", "/api/v1/requests/${segment}"))
                        .uri("lb://BUSINESS-SERVICE"))

                .route("protected_offers", r -> r
                        .path("/api/v1/offers/**")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://BUSINESS-SERVICE"))

                .route("protected_orders", r -> r
                        .path("/api/v1/customer/orders/**", "/api/v1/customer/**")
                        .filters(f -> f
                                .filter(authFilter.apply(new AuthenticationFilter.Config()))
                                .rewritePath("/api/v1/orders/(?<segment>.*)", "/api/v1/orders/${segment}"))
                        .uri("lb://BUSINESS-SERVICE"))

                .route("order_details_by_id", r -> r
                        .path("/api/v1/orders/{orderId}")
                        .filters(f -> f.filter(authFilter.apply(new AuthenticationFilter.Config())))
                        .uri("lb://BUSINESS-SERVICE"))

                // ══════════════════════════════════════════════════════════
                // 5. ЗАЩИЩЁННЫЕ — AUTH-SERVICE (профиль и т.д.)
                // ══════════════════════════════════════════════════════════
                .route("protected_auth", r -> r
                        .order(0)
                        .path("/auth/**")
                        .filters(f -> f
                                .filter(authFilter.apply(new AuthenticationFilter.Config()))
                                .rewritePath("/auth/(?<segment>.*)", "/${segment}"))
                        .uri("lb://AUTH-SERVICE"))

                .build();
    }
}
