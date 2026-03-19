package org.example.businessservice.business.request.controller;

import lombok.RequiredArgsConstructor;
import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.example.businessservice.business.request.dto.RequestCreateDto;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.example.businessservice.business.request.service.RequestLogicService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


import java.util.List;
@Slf4j
@RestController
@RequestMapping("/api/v1/requests")
@RequiredArgsConstructor
public class RequestController {

    private final RequestLogicService requestService;

    @PostMapping(value = "/create", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createRequest(
            @ModelAttribute RequestCreateDto dto,
            @RequestPart(value = "files", required = false) List<MultipartFile> files,
            @RequestHeader("Authorization") String authHeader) { // Получаем весь заголовок

        log.info("📥 [CONTROLLER] Передаем запрос в сервис");
        // Передаем токен в сервис
        String response = requestService.createRequest(dto, files, authHeader);
        return ResponseEntity.ok(response);
    }

    // 1. Получение всех открытых заявок (для мастеров)
    // Стандарт N+1 решен в сервисе через JOIN FETCH
    @GetMapping("/all")
    public @NonNull ResponseEntity<@NonNull Page<@NonNull ServiceRequest>> getAllRequests(
            @PageableDefault(size = 5, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {

        log.info("📡 [CONTROLLER] Запрос всех заявок с пагинацией: {}", pageable);
        return ResponseEntity.ok(requestService.getAllOpenRequests(pageable));
    }

    // 2. Получение деталей конкретной заявки с картинками
    @GetMapping("/{id}")
    public @NonNull ResponseEntity<@NonNull ServiceRequest> getRequestById(@PathVariable @NonNull Long id) {
        return ResponseEntity.ok(requestService.getRequestById(id));
    }
    @GetMapping("/my")
    public ResponseEntity<@NonNull Page< @NonNull ServiceRequest>> getMyRequests(
            @PageableDefault(size = 5, sort = "id", direction = Sort.Direction.DESC) Pageable pageable,
            @RequestHeader("Authorization") String authHeader) {

        return ResponseEntity.ok(requestService.getMyRequests(pageable, authHeader));
    }
}