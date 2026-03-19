package org.example.businessservice.business.order.service;
import lombok.RequiredArgsConstructor;
import lombok.NonNull;
import lombok.extern.log4j.Log4j2;
import org.example.businessservice.business.offer.dao.entity.Offer;
import org.example.businessservice.business.offer.dao.repository.OfferRepository;
import org.example.businessservice.business.order.dto.OrderDetailResponseDto;
import org.example.businessservice.business.order.dto.OrderResponseDto;
import org.example.businessservice.business.order.dao.entity.Order;
import org.example.businessservice.business.order.dao.repository.OrderRepository;
import org.example.businessservice.business.rabbitMq.RabbitMqProducer;
import org.example.businessservice.business.request.constant.RequestStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
@Log4j2
@Service
@RequiredArgsConstructor
public class OrderService {
    private final RabbitMqProducer rabbitMqProducer;
    private final OrderRepository orderRepository;
    private final OfferRepository offerRepository;

    @Transactional
    public @NonNull OrderResponseDto acceptOffer(@NonNull Long offerId, @NonNull Long clientId) {
        // 1. Используем JOIN FETCH (findByIdWithRequest), чтобы не было N+1
        Offer offer = offerRepository.findByIdWithRequest(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Təklif tapılmadı."));

        // 2. Проверка прав: только тот, кто создал Request, может принять Offer
        if (!offer.getRequest().getUserId().equals(clientId)) {
            throw new IllegalArgumentException("Bu təklifi qəbul etmək üçün icazəniz yoxdur!");
        }

        // 3. Обновление статусов
        offer.setIsAccepted(true);
        offer.getRequest().setStatus(RequestStatus.IN_PROGRESS);

        // 4. Создание записи о сделке (Order)
        Order order = Order.builder()
                .offer(offer)
                .clientId(clientId)
                .createdAt(LocalDateTime.now())
                .orderDetails("Usta (ID: " + offer.getMasterId() + ") işə başladı.")
                .build();

        Order saved = orderRepository.save(order);
        try {
            // masterEmail пока твой для теста
            String masterEmail = "aslanmammadov1992@gmail.com";

            rabbitMqProducer.sendOrderNotification(
                    masterEmail,
                    offer.getPrice(),
                    saved.getId()
            );
            log.info("📧 Данные заказа успешно переданы в RabbitMQ для отправки мастеру");
        } catch (Exception e) {
            log.error("❌ Ошибка при попытке отправить уведомление в RabbitMQ: {}", e.getMessage());
        }
        return OrderResponseDto.builder()
                .orderId(saved.getId())
                .requestId(offer.getRequest().getId())
                .masterId(offer.getMasterId())
                .status(RequestStatus.IN_PROGRESS.name())
                .createdAt(saved.getCreatedAt())
                .build();
    }
    @Transactional(readOnly = true)
    public OrderDetailResponseDto getOrderDetail(Long orderId) {
        log.info("🔍 [SERVICE] Поиск деталей заказа ID: {}", orderId);

        // Используй метод репозитория с JOIN FETCH, если он у тебя есть (например findByIdWithDetails)
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Sifariş tapılmadı: " + orderId));

        Offer offer = order.getOffer();
        var request = offer.getRequest();

        // Рассчитываем статус для фронтенда
        int statusIndex = switch (request.getStatus()) {
            case OPEN -> 1;
            case OFFERED -> 2;
            case IN_PROGRESS -> 3;
            case COMPLETED -> 4;
            default -> 0;
        };

        return OrderDetailResponseDto.builder()
                .orderId(order.getId())
                .orderDetails(order.getOrderDetails())
                .status(request.getStatus().name())
                .statusIndex(statusIndex)
                .price(offer.getPrice())
                .proposedDate(offer.getProposedDate())
                .proposedTime(offer.getProposedTime())
                .masterId(offer.getMasterId())
                .build();
    }
}
