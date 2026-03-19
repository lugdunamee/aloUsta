package org.example.businessservice.business.offer.dao.entity;

import jakarta.persistence.*;
import lombok.*;
import org.example.businessservice.business.request.entity.ServiceRequest;

import java.math.BigDecimal;

@Entity
@Table(name = "offers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ID мастера из auth-service
    @Column(name = "master_id", nullable = false)
    private @NonNull Long masterId;

    // Связь с заказом
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private ServiceRequest request;

    @Column(nullable = false) // Цена всё же обязательна
    private String price;

    @Column(nullable = true) // Сделали необязательным
    private String comment;

    @Column(nullable = true) // Сделали необязательным
    private String proposedDate;

    @Column(nullable = true) // Сделали необязательным
    private String proposedTime;

    @Builder.Default
    @Column(nullable = false)
    private Boolean isAccepted = false;

}