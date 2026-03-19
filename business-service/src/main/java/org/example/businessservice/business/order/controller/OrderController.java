package org.example.businessservice.business.order.controller;

import lombok.RequiredArgsConstructor;
import lombok.NonNull;
import lombok.extern.log4j.Log4j2;
import org.example.businessservice.business.order.dto.OrderDetailResponseDto;
import org.example.businessservice.business.order.dto.OrderResponseDto;
import org.example.businessservice.business.order.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@Log4j2
@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/accept/{offerId}")
    public @NonNull ResponseEntity<@NonNull OrderResponseDto> acceptOffer(
            @PathVariable @NonNull Long offerId,
            @RequestHeader("X-User-Id") @NonNull Long clientId) {

        log.info("📥 [ORDER CONTROLLER] Клиент {} пытается принять предложение {}", clientId, offerId);

        OrderResponseDto response = orderService.acceptOffer(offerId, clientId);

        log.info("✅ [ORDER CONTROLLER] Предложение {} принято. Заказ создан.", offerId);
        return ResponseEntity.ok(response);
    }
    // 2. НОВЫЙ МЕТОД: Для получения деталей заказа (для React)
    @GetMapping("/{orderId}")
    public ResponseEntity<@NonNull OrderDetailResponseDto> getOrderDetail(@PathVariable @NonNull Long orderId) {
        log.info("🔍 [ORDER CONTROLLER] Запрос деталей заказа ID: {}", orderId);

        // Вызываем метод сервиса, который собирает данные из Business и Security
        OrderDetailResponseDto response = orderService.getOrderDetail(orderId);

        return ResponseEntity.ok(response);
    }
}