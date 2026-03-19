package org.example.springboot3xv2.security.service.services;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.dto.OtpRequest;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;
@Log4j2
@Service
@RequiredArgsConstructor
public class OtpService {
    private final RedisTemplate<String, Object> redisTemplate;
    private static final String ADMIN_MAGIC_PREFIX = "ADMIN_MAGIC:";
    private static final String OTP_PREFIX = "OTP:";
    private static final String DATA_PREFIX = "PENDING_DATA:";
    private static final String LIMIT_PREFIX = "LIMIT:";

    // 1. Основной метод для регистрации
    public String generateAndSaveOtp(OtpRequest request) {
        String email = request.email();
        checkAndIncrementLimit(email); // Вызов общего метода проверки

        String code = generateCode();
        redisTemplate.opsForValue().set(OTP_PREFIX + email, code, 5, TimeUnit.MINUTES);
        redisTemplate.opsForValue().set(DATA_PREFIX + email, request, 5, TimeUnit.MINUTES);

        return code;
    }

    // 2. Метод для восстановления пароля
    public String generateAndSaveOtpForEmail(String email) {
        checkAndIncrementLimit(email); // Вызов общего метода проверки

        String code = generateCode();
        redisTemplate.opsForValue().set(OTP_PREFIX + email, code, 5, TimeUnit.MINUTES);

        return code;
    }

    // --- ВСПОМОГАТЕЛЬНЫЕ ПРИВАТНЫЕ МЕТОДЫ (Убирают дублирование) ---

    private void checkAndIncrementLimit(String email) {
        String limitKey = LIMIT_PREFIX + email;
        Integer count = (Integer) redisTemplate.opsForValue().get(limitKey);

        if (count != null && count >= 5) {
            throw new IllegalArgumentException("Limit keçilib: Bir saatda maksimum 5 OTP ala bilərsiniz");
        }

        if (count == null) {
            redisTemplate.opsForValue().set(limitKey, 1, 1, TimeUnit.HOURS);
        } else {
            redisTemplate.opsForValue().increment(limitKey);
        }
    }

    private String generateCode() {
        return String.valueOf((int)((Math.random() * 900000) + 100000));
    }

    public OtpRequest getPendingData(String email) {
        return (OtpRequest) redisTemplate.opsForValue().get(DATA_PREFIX + email);
    }
    public void savePendingData(String email, OtpRequest request) {
        // Временные данные хранятся 5 минут
        redisTemplate.opsForValue().set(DATA_PREFIX + email, request, 5, TimeUnit.MINUTES);
        log.info("💾 [OTP] Данные пользователя сохранены во временный кэш: {}", email);
    }

    public boolean validateOtp(String email, String code) {
        String savedCode = (String) redisTemplate.opsForValue().get(OTP_PREFIX + email);
        return savedCode != null && savedCode.equals(code);
    }

    public void clear(String email) {
        redisTemplate.delete(OTP_PREFIX + email);
        redisTemplate.delete(DATA_PREFIX + email);
    }
    // Префикс для админских токенов


    // 1. Сохраняем магический токен (валиден 30 минут)
    public void saveAdminMagicToken(String email, String token) {
        // Ключ — это сам токен, значение — email админа
        redisTemplate.opsForValue().set(ADMIN_MAGIC_PREFIX + token, email, 30, TimeUnit.MINUTES);
        log.info("🔑 [SECURITY] Magic Token сохранен в Redis для: {}", email);
    }

    // 2. Достаем email по токену и СРАЗУ удаляем его (One-time link)
    public String getEmailByAdminToken(String token) {
        String key = ADMIN_MAGIC_PREFIX + token;
        String email = (String) redisTemplate.opsForValue().get(key);

        if (email != null) {
            redisTemplate.delete(key); // Сжигаем мост после первого прохода
            log.info("🔥 [SECURITY] Magic Token использован и удален: {}", token);
        }

        return email;
    }
}