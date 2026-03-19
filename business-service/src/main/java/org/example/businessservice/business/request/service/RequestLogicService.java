package org.example.businessservice.business.request.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.businessservice.business.request.constant.RequestStatus;
import org.example.businessservice.business.request.dto.RequestCreateDto;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.example.businessservice.business.request.mapper.RequestMapper;
import org.example.businessservice.business.request.repository.ServiceRequestRepository;
import org.example.businessservice.business.request.utils.JwtUtils;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import lombok.NonNull;
import org.springframework.data.domain.Pageable;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.UUID;

import java.time.Duration;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RequestLogicService {

    private final ServiceRequestRepository requestRepository;
    private final RequestMapper requestMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final RabbitTemplate rabbitTemplate;
    private final JwtUtils jwtUtils;
    @Transactional
    public @NonNull String createRequest(
            @NonNull RequestCreateDto dto,
            List<MultipartFile> images, // Добавили этот аргумент (теперь их 3)
            @NonNull String authHeader) {

        // 1. Redis Rate Limit (SRV-02)
        String token = authHeader.substring(7);
        Long userId = jwtUtils.extractUserId(token); // Теперь userId доступен

// 2. ЗАТЕМ используем userId для создания уникального ключа
        String lockKey = "rate_limit:request:" + userId;

// 3. Теперь rate limit работает корректно для каждого пользователя
        Boolean isAllowed = redisTemplate.opsForValue().setIfAbsent(lockKey, "LOCKED", Duration.ofSeconds(30));

        if (Boolean.FALSE.equals(isAllowed)) {
            log.warn("User {} çox tez-tez sorğu göndərir", userId);
            throw new IllegalArgumentException("Zəhmət olmasa 30 saniyə gözləyin.");
        }

        // 2. Маппинг DTO в Entity
        ServiceRequest request = requestMapper.toEntity(dto);
        request.setTitle(dto.getTitle());       // Явная подстраховка
        request.setDescription(dto.getDescription());
        request.setUserId(userId);
        request.setStatus(RequestStatus.OPEN);
        request.setOfferCount(0);

        ServiceRequest savedRequest = requestRepository.save(request);
        log.info("Yeni sifariş yaradıldı: ID {}", savedRequest.getId());

        List<String> imageUrls = new ArrayList<>();
        if (images != null && !images.isEmpty()) {
            try {
                // 1. Создаем уникальную папку для пользователя и его заявки
                // uploads/user_{userId}/request_{requestId}/
                Path userRequestDir = Paths.get("uploads",
                        "user_" + userId,
                        "request_" + savedRequest.getId()).toAbsolutePath().normalize();
                Files.createDirectories(userRequestDir);

                for (MultipartFile file : images) {
                    if (!file.isEmpty()) {
                        // Генерируем уникальное имя файла, чтобы избежать коллизий
                        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
                        Path targetLocation = userRequestDir.resolve(fileName);
                        // 2. Копируем файл
                        Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

                        // 3. Формируем путь, который будет виден мастерам
                        // Пример пути: /uploads/user_123/request_456/unique-uuid_image.jpg
                        String webPath = "/uploads/user_" + userId + "/request_" + savedRequest.getId() + "/" + fileName;
                        imageUrls.add(webPath);
                    }
                }
                // Привязываем список путей к сущности
                savedRequest.setImageUrls(imageUrls);
                // Сохраняем заявку второй раз уже с путями к картинкам


            } catch (IOException ex) {
                log.error("Could not store file", ex);
                throw new RuntimeException("Файлы не удалось загрузить", ex);
            }
        }   // 3. Сохранение в БД

        // 4. RabbitMQ: Отправка уведомления на обработку фото
        // Теперь проверяем список images, который пришел отдельно
        if (images != null && !images.isEmpty()) {
            rabbitTemplate.convertAndSend("request.exchange", "request.routing.key", savedRequest.getId());
            log.info("Sifariş ID {} üçün {} şəkil emala göndərildi", savedRequest.getId(), images.size());
        }

        return "Sifariş №" + savedRequest.getId() + " qəbul edildi.";
    }
    // 5. Получение деталей заказа с картинками (Стандарт N+1 решен)
    @Transactional(readOnly = true)
    public ServiceRequest getRequestById(Long id) {
        log.info("Sifariş detalı gətirilir: ID {}", id);
        return requestRepository.findByIdWithImages(id)
                .orElseThrow(() -> new IllegalArgumentException("Sifariş tapılmadı: " + id));
    }

    @Transactional(readOnly = true)
    public @NonNull Page<@NonNull ServiceRequest> getAllOpenRequests(@NonNull Pageable pageable) {
        log.info("🔍 [SERVICE] Aktiv sifarişlər gətirilir. Səhifə: {}, Ölçü: {}",
                pageable.getPageNumber(), pageable.getPageSize());

        return requestRepository.findAllWithImages(pageable);
    }


    @Transactional(readOnly = true)
    public @NonNull Page<@NonNull ServiceRequest> getMyRequests(
            @NonNull Pageable pageable,
            @NonNull String authHeader) {

        // 1. Извлекаем токен и userId (как ты уже делал в createRequest)
        String token = authHeader.substring(7);
        Long userId = jwtUtils.extractUserId(token);

        log.info("🔍 [SERVICE] Client №{} üçün öz sifarişləri gətirilir. Səhifə: {}",
                userId, pageable.getPageNumber());

        // 2. Вызываем метод репозитория с JOIN FETCH для картинок и пагинацией
        return requestRepository.findAllByUserId(userId, pageable);
    }



}