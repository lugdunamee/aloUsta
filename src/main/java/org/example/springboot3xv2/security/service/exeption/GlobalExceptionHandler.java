package org.example.springboot3xv2.security.service.exeption;

import jakarta.servlet.http.HttpServletRequest;
import lombok.NonNull;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.dto.MyErrorResponse;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.ui.Model;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.Objects;

@Log4j2
@ControllerAdvice
public class GlobalExceptionHandler {

    // 1. 401 Unauthorized
    @ExceptionHandler({BadCredentialsException.class, AuthenticationException.class})
    public ResponseEntity<@NonNull MyErrorResponse> handleUnauthorized(
            @NonNull Exception ex,
            @NonNull HttpServletRequest request) {
        log.warn("ОШИБКА АУТЕНТИФИКАЦИИ: {} на {}", ex.getMessage(), request.getRequestURI());
        return buildResponse(HttpStatus.UNAUTHORIZED, "Ошибка входа: Неверный логин или пароль", request);
    }

    // 2. 403 Forbidden
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<@NonNull MyErrorResponse> handleForbidden(
            @SuppressWarnings("unused") @NonNull AccessDeniedException ex,
            @NonNull HttpServletRequest request) {
        log.warn("ОШИБКА АВТОРИЗАЦИИ: Доступ запрещен к {}", request.getRequestURI());
        return buildResponse(HttpStatus.FORBIDDEN, "Доступ запрещен: недостаточно прав", request);
    }

    // 3. 400 Bad Request (Validation) - Здесь перехватываются ошибки пароля из OtpRequest
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<@NonNull MyErrorResponse> handleValidation(
            @NonNull MethodArgumentNotValidException ex,
            @NonNull HttpServletRequest request) {
        log.error("ОШИБКА ВАЛИДАЦИИ в запросе на {}", request.getRequestURI());

        String rawMsg = (ex.getBindingResult().getFieldError() != null)
                ? ex.getBindingResult().getFieldError().getDefaultMessage()
                : "Ошибка валидации данных";

        String msg = Objects.requireNonNullElse(rawMsg, "Некорректные данные");

        return buildResponse(HttpStatus.BAD_REQUEST, msg, request);
    }

    // --- НОВОЕ: 4. 400 Bad Request (Бизнес-логика: лимиты, неверный OTP, просроченный кэш) ---
    @ExceptionHandler(IllegalArgumentException.class)
    public @NonNull Object handleIllegalArgument(
            @NonNull IllegalArgumentException ex,
            @NonNull HttpServletRequest request,
            Model model) {
        log.warn("БИЗНЕС-ОШИБКА: {} на {}", ex.getMessage(), request.getRequestURI());
        return processErrorResponse(HttpStatus.BAD_REQUEST, ex.getMessage(), request, model);
    }

    // 5. 409 Conflict (Кастомное - если юзер уже есть)
    @ExceptionHandler(UserAlreadyExistsException.class)
    public @NonNull Object handleUserAlreadyExists(
            @NonNull UserAlreadyExistsException ex,
            @NonNull HttpServletRequest request,
            Model model) {
        log.warn("КОНФЛИКТ РЕГИСТРАЦИИ: {}", ex.getMessage());
        return processErrorResponse(HttpStatus.CONFLICT, ex.getMessage(), request, model);
    }

    // 6. Системные ошибки БД
    @ExceptionHandler(DataIntegrityViolationException.class)
    public @NonNull Object handleDataIntegrity(
            @NonNull DataIntegrityViolationException ex,
            @NonNull HttpServletRequest request,
            Model model) {
        log.error("ОШИБКА ЦЕЛОСТНОСТИ ДАННЫХ БД: {}", ex.getMessage());
        return processErrorResponse(HttpStatus.CONFLICT, "Данные уже существуют", request, model);
    }

    @SuppressWarnings("SameParameterValue")
    private @NonNull Object processErrorResponse(@NonNull HttpStatus status, @NonNull String msg, HttpServletRequest request, Model model) {
        String contentType = request.getHeader("Content-Type");
        // Если запрос пришел от Postman/JS (JSON)
        if (contentType != null && contentType.contains("application/json")) {
            return buildResponse(status, msg, request);
        }
        // Если запрос от HTML формы
        model.addAttribute("errorMessage", msg);
        return "register";
    }

    private ResponseEntity<@NonNull MyErrorResponse> buildResponse(
            @NonNull HttpStatus status,
            @NonNull String message,
            @NonNull HttpServletRequest request) {

        MyErrorResponse error = MyErrorResponse.builder()
                .status(status.value())
                .message(message)
                .path(request.getRequestURI())
                .timestamp(System.currentTimeMillis())
                .build();

        return ResponseEntity.status(status).body(error);
    }
}