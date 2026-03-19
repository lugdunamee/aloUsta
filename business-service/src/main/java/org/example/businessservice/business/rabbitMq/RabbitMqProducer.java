package org.example.businessservice.business.rabbitMq;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.businessservice.business.request.rabbit.RabbitMqRequestConfig;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Log4j2
public class RabbitMqProducer {
    private final RabbitTemplate rabbitTemplate;

    public void sendOrderNotification(String email, String price, Long orderId) {
        // Данные для уведомления
        Map<String, Object> messageData = Map.of(
                "email", email,
                "price", price,
                "orderId", orderId
        );

        // ОТПРАВЛЯЕМ ЧЕРЕЗ EXCHANGE (как в твоем конфиге)
        rabbitTemplate.convertAndSend(
                RabbitMqRequestConfig.REQUEST_EXCHANGE,    // "requestExchange"
                RabbitMqRequestConfig.NOTIFY_ROUTING_KEY, // "notificationRoutingKey"
                messageData
        );

        log.info("🚀 [BUSINESS] Уведомление для {} отправлено через Exchange", email);
    }
}