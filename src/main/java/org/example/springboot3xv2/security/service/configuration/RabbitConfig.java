package org.example.springboot3xv2.security.service.configuration;

import lombok.extern.log4j.Log4j2;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Log4j2
@Configuration
public class RabbitConfig {

    public static final String OTP_QUEUE = "otp_queue";
    public static final String REGISTRATION_QUEUE = "user.registration.queue";
    public static final String NOTIFICATION_QUEUE = "order_notification_queue";

    @Bean//Ustaya Sms Göndərmək
    public Queue notificationQueue() {
        return new Queue(NOTIFICATION_QUEUE, true);
    }
    @Bean
    public Queue otpQueue() {
        log.info("Creating durable queue for OTP verification: {}", OTP_QUEUE);
        return new Queue(OTP_QUEUE, true);
    }

    @Bean
    public Queue registrationQueue() {
        log.info("Initialising user registration event queue: {}", REGISTRATION_QUEUE);
        return new Queue(REGISTRATION_QUEUE, true);
    }

    @Bean
    public JacksonJsonMessageConverter jacksonJsonMessageConverter() {
        log.info("Configuring JacksonJsonMessageConverter for automated JSON mapping (Spring 4.x compatible)");
        return new JacksonJsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         JacksonJsonMessageConverter jacksonJsonMessageConverter) {
        log.info("Setting up RabbitTemplate with connectionFactory: {} and JSON converter", connectionFactory.getVirtualHost());

        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jacksonJsonMessageConverter);
        template.setObservationEnabled(true);

        log.info("RabbitTemplate is fully configured and ready for production");
        return template;
    }
}