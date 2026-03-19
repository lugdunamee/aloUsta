package org.example.springboot3xv2.security.service.component;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.configuration.RabbitConfig;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

import java.util.Map;

@Log4j2
@Component
@RequiredArgsConstructor
public class RabbitMqConsumer {

    private final JavaMailSender mailSender;

    /**
     * Слушатель для уведомлений о завершенной регистрации
     */
    @RabbitListener(queues = RabbitConfig.REGISTRATION_QUEUE)
    public void consumeRegistrationMessage(String message) {
        log.info("📢 [CONSUMER] Получено системное уведомление: {}", message);
    }

    /**
     * Слушатель для обработки OTP кодов
     */
    @RabbitListener(queues = RabbitConfig.OTP_QUEUE)
    public void consumeOtpMessage(Map<String, Object> data) {
        log.info("📥 [CONSUMER STEP 1] Сообщение извлечено из очереди {}", RabbitConfig.OTP_QUEUE);

        // Безопасно извлекаем данные
        String email = String.valueOf(data.get("email"));
        String otp = String.valueOf(data.get("otp"));

        log.info("📋 [CONSUMER STEP 2] Подготовка письма для: {}", email);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            // Используй свой email из application.properties
            message.setFrom("AloUsta <aslanmammadov1992@gmail.com>");
            message.setTo(email);
            message.setSubject("AloUsta - Təsdiq kodu");
            message.setText("Salam! AloUsta platformasında qeydiyyatı tamamlamaq üçün təsdiq kodunuz: " + otp);

            log.info("📡 [CONSUMER STEP 3] Попытка соединения с SMTP сервером Google...");

            mailSender.send(message);

            log.info("✅ [CONSUMER SUCCESS] Код {} доставлен на почту {}", otp, email);

        } catch (org.springframework.mail.MailAuthenticationException e) {
            log.error("❌ [AUTH ERROR] Ошибка авторизации Gmail! Проверь App Password. Текст: {}", e.getMessage());
        } catch (org.springframework.mail.MailSendException e) {
            log.error("📡 [CONNECTION ERROR] Не удалось связаться с сервером Gmail. Детали: {}", e.getMessage());
        } catch (Exception e) {
            log.error("⚠️ [SYSTEM ERROR] Непредвиденная ошибка в Consumer: {}", e.getClass().getSimpleName());
            log.error("📝 Описание: {}", e.getMessage());
        }
    }
    @RabbitListener(queues = "order_notification_queue")
    public void consumeOrderNotification(Map<String, Object> data) {
        String email = String.valueOf(data.get("email"));
        String price = String.valueOf(data.get("price"));
        String orderId = String.valueOf(data.get("orderId"));

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("AloUsta <aslanmammadov1992@gmail.com>");
            message.setTo(email);
            message.setSubject("Yeni Sifariş Təsdiqləndi! #" + orderId);
            message.setText("Salam! Sizin " + price + " AZN məbləğindəki təklifiniz qəbul edildi. \nSifariş nömrəsi: #" + orderId);

            mailSender.send(message);
            log.info("✅ [NOTIFY SUCCESS] Уведомление о заказе #{} отправлено мастеру {}", orderId, email);

            // ТУТ ЖЕ МОЖНО ДОБАВИТЬ ЛОГИКУ БАННЕРА (WebSocket)
            // webSocketService.sendToUser(email, "Yeni sifariş qəbul edildi: " + price + " AZN");

        } catch (Exception e) {
            log.error("❌ Ошибка отправки уведомления мастеру: {}", e.getMessage());
        }
    }

}