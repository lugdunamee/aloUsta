package org.example.businessservice.business.payment.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_transactions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long requestId;
    private Long offerId;
    private Long customerId;
    private Long masterId;

    private BigDecimal amount;
    private String status; // SUCCESS, FAILED
    private Long orderId;
    private String serviceType; // Название услуги (из заказа)
    private String orderDetails; // Описание (то, что ты вводил в БД)
    private int statusIndex; // 0, 1, 2, 3... для полоски прогресса

    // Данные мастера (из базы Security)
    private String masterName;
    private String masterRating;
    private String masterPhone;

    // Данные оплаты (из таблицы Offers)
    private String price;
    private String time;
    @CreationTimestamp
    private LocalDateTime createdAt;
}