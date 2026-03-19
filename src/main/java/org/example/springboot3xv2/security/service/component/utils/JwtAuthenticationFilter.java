package org.example.springboot3xv2.security.service.component.utils;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;
    private final UserDetailsService userDetailsService;
    private static final String[] PUBLIC_ENDPOINTS = {
            "/login",
            "/register",
            "/request-otp",
            "/verify-otp",
            "/send-otp",
            "/forgot-password",
            "/reset-password",
            "/v3/api-docs",
            "/swagger-ui"
    };
    private boolean isPublicEndpoint(String path) {
        for (String endpoint : PUBLIC_ENDPOINTS) {
            if (path.startsWith(endpoint)) {
                return true;
            }
        }
        return false;
    }
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {
        String path = request.getServletPath();
        if (isPublicEndpoint(path)) {
            filterChain.doFilter(request, response);

            return;
        }
        String token = null;

        // 1. Извлекаем из Header (Bearer токен)
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }

        // 2. Если в Header нет, проверяем Cookies (для браузера)
        if (token == null && request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("jwt".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }
        try {
            if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                String username = jwtUtils.extractUsername(token);

                // 🛠️ ДОБАВЛЯЕМ ИЗВЛЕЧЕНИЕ РОЛИ
                String role = jwtUtils.extractRole(token);

                if (username != null) {
                    log.info("🔹 [JWT FILTER] Обработка запроса от: {} | Роль из токена: {}", username, role);

                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                    if (jwtUtils.isTokenValid(token, userDetails.getUsername())) {
                        // В authToken мы передаем authorities из БД (userDetails),
                        // но наличие роли в логах выше помогает убедиться, что JWT сформирован верно.
                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                userDetails, null, userDetails.getAuthorities());

                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);

                        log.debug("✅ Пользователь {} ({}) успешно аутентифицирован", username, role);
                    }
                }
            }
        } catch (Exception e) {
            log.error("❌ Ошибка аутентификации по JWT: {}", e.getMessage());
        }
        // 4. Валидация
        try {
            if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                String username = jwtUtils.extractUsername(token);

                if (username != null) {
                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                    if (jwtUtils.isTokenValid(token, userDetails.getUsername())) {
                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                userDetails, null, userDetails.getAuthorities());

                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);

                        log.debug("Пользователь {} успешно аутентифицирован", username);
                    }
                }
            }
        } catch (Exception e) {
            // Если токен невалидный, просто не ставим аутентификацию.
            // Spring Security сам выдаст 401 через EntryPoint, если доступ к ресурсу закрыт.
            log.error("Ошибка аутентификации по JWT: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}