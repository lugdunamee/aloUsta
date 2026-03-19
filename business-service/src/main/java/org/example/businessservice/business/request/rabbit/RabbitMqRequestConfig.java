package org.example.businessservice.business.request.rabbit;

import org.springframework.amqp.core.*;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqRequestConfig {

    public static final String REQUEST_EXCHANGE = "requestExchange";
    public static final String REQUEST_QUEUE = "requestQueue";
    public static final String REQUEST_ROUTING_KEY = "requestRoutingKey";
    public static final String NOTIFY_QUEUE = "order_notification_queue";
    public static final String NOTIFY_ROUTING_KEY = "notificationRoutingKey";
    @Bean
    public DirectExchange requestExchange() {
        return new DirectExchange(REQUEST_EXCHANGE);
    }

    @Bean
    public Queue requestQueue() {
        return new Queue(REQUEST_QUEUE, true); // true - очередь долговечна
    }
    @Bean
    public Queue notifyQueue() {
        return new Queue(NOTIFY_QUEUE, true);
    }
    @Bean
    public Binding requestBinding(@Qualifier("requestQueue")Queue requestQueue, DirectExchange requestExchange) {
        return BindingBuilder.bind(requestQueue).to(requestExchange).with(REQUEST_ROUTING_KEY);
    }
    @Bean
    public Binding notifyBinding(@Qualifier("notifyQueue") Queue notifyQueue, DirectExchange requestExchange) {
        return BindingBuilder.bind(notifyQueue).to(requestExchange).with(NOTIFY_ROUTING_KEY);
    }
}