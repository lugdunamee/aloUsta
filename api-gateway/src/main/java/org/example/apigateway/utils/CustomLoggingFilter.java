package org.example.apigateway.utils;

import lombok.NonNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.support.ServerWebExchangeUtils;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class CustomLoggingFilter implements GlobalFilter, Ordered {
    private static final Logger log = LoggerFactory.getLogger(CustomLoggingFilter.class);

    @Override
    public @NonNull Mono<@NonNull Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long startTime = System.currentTimeMillis();
        String path = exchange.getRequest().getPath().toString();
        String method = exchange.getRequest().getMethod().name();

        log.info("[GATEWAY-IN] >>> {} {}", method, path);

        return chain.filter(exchange).then(Mono.fromRunnable(() -> {
            long endTime = System.currentTimeMillis();

            // Получаем ID маршрута, который выбрал Gateway
            Route route = exchange.getAttribute(ServerWebExchangeUtils.GATEWAY_ROUTE_ATTR);
            String routeId = (route != null) ? route.getId() : "ROUTE_NOT_FOUND";

            HttpStatus status = (HttpStatus) exchange.getResponse().getStatusCode();

            log.info("[GATEWAY-OUT] <<< {} {} | Route: {} | Status: {} | Time: {} ms",
                    method, path, routeId, status, (endTime - startTime));

            // Если 401, а логов из AuthenticationFilter всё еще нет - это Spring Security
            if (status == HttpStatus.UNAUTHORIZED) {
                log.error("🚨 [DEBUG] Получен 401! Если в консоли нет лога '🔍 [FILTER CHECK]', значит запрос заблокировал Spring Security Гейтвея до попадания в маршрут.");
            }
        }));
    }

    @Override
    public int getOrder() {
        return -1; // Самый высокий приоритет
    }
}