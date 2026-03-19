package org.example.businessservice.business.request.entity;

import jakarta.persistence.*;
import lombok.*;
import org.example.businessservice.business.request.constant.RequestStatus;
import java.util.List;

@Entity
@Table(name = "service_requests")
@Getter @Setter // Проверь, что они на месте!
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;

    @Column(name = "user_id")
    private Long userId;

    @Enumerated(EnumType.STRING)
    private RequestStatus status;

    @ElementCollection
    private List<String> imageUrls;
    @Builder.Default
    @Column(name = "offer_count", nullable = false)
    private Integer offerCount = 0;

    // --- НОВЫЕ ПОЛЯ, КОТОРЫХ НЕ ХВАТАЛО ---
    private String address;      // Адрес клиента
    private String preferredDate; // Дата, которую выбрал клиент
    private String preferredTime; // Время (timeRange)
}