package org.example.businessservice.business.request.exeption;

import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalBusinessExceptionHandler {

    // 1. Ошибка размера файлов (Специфическая ловушка для Spring Boot 4)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<@NonNull Map<String, String>> handleMaxSize(@NonNull MaxUploadSizeExceededException ex) {
        log.warn("Fayl limiti aşıldı: {}", ex.getMessage());
        return ResponseEntity
                .status(HttpStatus.CONTENT_TOO_LARGE) // 413
                .body(Map.of("error", "Fayllar çox böyükdür (Maksimum limit: 10MB)"));
    }

    // 2. Ошибки валидации (400)
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<@NonNull Map<String, String>> handleIllegalArgument(@NonNull IllegalArgumentException ex) {
        // Добавь 'ex' вторым аргументом, чтобы увидеть Stacktrace в консоли!
        log.warn("Validasiya xətası: ", ex);

        return ResponseEntity
                .badRequest()
                .body(Map.of("error", ex.getMessage()));
    }

    // 3. ТВОЯ ОПЛАТА И ДРУГИЕ RUNTIME (402)
    // Оставляем как ты просил — всё, что падает в процессе, летит как 402
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<@NonNull Map<String, String>> handleRuntime(@NonNull RuntimeException ex) {
        log.error("Runtime xətası: {}", ex.getMessage());
        return ResponseEntity
                .status(HttpStatus.PAYMENT_REQUIRED)
                .body(Map.of("error", ex.getMessage()));
    }

    // 4. Глобальный сбой (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<@NonNull Map<String, String>> handleGeneral(@NonNull Exception ex) {
        log.error("Kritik xəta: ", ex);
        return ResponseEntity
                .internalServerError()
                .body(Map.of("error", "Daxili server xətası baş verdi"));
    }
}