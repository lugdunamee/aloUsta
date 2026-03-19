package org.example.businessservice.business.order.dao.entity;

import jakarta.persistence.*;
import lombok.*;
import org.example.businessservice.business.offer.dao.entity.Offer;

import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Builder.Default
    private Integer offerCount = 0;
    // Связь с конкретным предложением мастера, которое выбрал клиент
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id", nullable = false, unique = true)
    private Offer offer;

    // ID клиента (кто подтвердил сделку)
    @Column(name = "client_id", nullable = false)
    private Long clientId;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "order_details", length = 500)
    private String orderDetails;
    @PrePersist
    protected void onCreate() {
        if (this.offerCount == null) {
            this.offerCount = 0;
        }
    }
}