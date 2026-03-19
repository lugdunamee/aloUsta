package org.example.springboot3xv2.security.service.services;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.configuration.RabbitConfig;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Log4j2
@Service
@RequiredArgsConstructor
public class RabbitMqProducer {

    private final RabbitTemplate rabbitTemplate;
    /**
     * Отправка OTP кода. Этот метод вызывает AuthService на Шаге 1.
     */
    public void sendOtpMessage(String email, String otp) {
        log.info("📧 [PRODUCER] OTP göndərilir: {}", email);

        Map<String, String> message = Map.of(
                "email", email,
                "otp", otp
        );

        try {
            // Импортируем константу из пакета configuration
            rabbitTemplate.convertAndSend(RabbitConfig.OTP_QUEUE, message);
            log.info("🚀 [PRODUCER] OTP RabbitMQ-ya uğurla göndərildi");
        } catch (Exception e) {
            log.error("❌ [PRODUCER ERROR] OTP göndərmək mümkün olmadı: {}", e.getMessage());
            throw e;
        }
    }

    /**
     * Отправка события регистрации. Этот метод вызывает AuthService на Шаге 2.
     */
    public void sendRegistrationEvent(String email) {
        log.info("📢 [PRODUCER] Qeydiyyat tamamlandı: {}", email);

        try {
            rabbitTemplate.convertAndSend(RabbitConfig.REGISTRATION_QUEUE, email);
            log.debug("✅ Qeydiyyat mesajı göndərildi: {}", RabbitConfig.REGISTRATION_QUEUE);
        } catch (Exception e) {
            log.error("❌ [PRODUCER ERROR] Qeydiyyat hadisəsini göndərmək alınmadı: {}", e.getMessage());
        }
    }
    public void sendOrderNotification(String email, String price, Long orderId) {
        Map<String, Object> data = new HashMap<>();
        data.put("email", email);
        data.put("price", price);
        data.put("orderId", orderId);
        rabbitTemplate.convertAndSend(RabbitConfig.NOTIFICATION_QUEUE, data);
    }
}