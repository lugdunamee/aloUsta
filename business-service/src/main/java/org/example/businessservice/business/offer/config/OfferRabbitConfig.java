package org.example.businessservice.business.offer.config;

import lombok.extern.log4j.Log4j2;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory; // ВАЖНО: Спринговый импорт
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Log4j2
@Configuration
public class OfferRabbitConfig {

    public static final String OFFER_EXCHANGE = "offer.exchange";
    public static final String OFFER_ACCEPTED_QUEUE = "offer.accepted.queue";
    public static final String OFFER_ROUTING_KEY = "offer.accepted.key";

    // Создаем обменник (Exchange)
    @Bean
    public DirectExchange offerExchange() {
        return new DirectExchange(OFFER_EXCHANGE);
    }

    // Создаем очередь
    @Bean
    public Queue offerAcceptedQueue() {
        log.info("Initialising offer accepted event queue: {}", OFFER_ACCEPTED_QUEUE);
        return new Queue(OFFER_ACCEPTED_QUEUE, true);
    }

    // Связываем очередь с обменником через ключ
    @Bean
    public Binding offerBinding(Queue offerAcceptedQueue, DirectExchange offerExchange) {
        return BindingBuilder.bind(offerAcceptedQueue).to(offerExchange).with(OFFER_ROUTING_KEY);
    }

    // Тот самый современный конвертер без цифры 2
    @Bean
    public JacksonJsonMessageConverter jacksonJsonMessageConverter() {
        log.info("Configuring JacksonJsonMessageConverter (Spring 4.x compatible)");
        return new JacksonJsonMessageConverter();
    }

    // Конфигурируем Template
    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         JacksonJsonMessageConverter jacksonJsonMessageConverter) {
        log.info("Setting up RabbitTemplate for business-service");
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jacksonJsonMessageConverter);
        template.setObservationEnabled(true);
        return template;
    }
}