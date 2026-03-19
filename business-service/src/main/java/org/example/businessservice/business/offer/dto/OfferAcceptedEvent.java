package org.example.businessservice.business.offer.dto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

// Это просто Java-объект (POJO) для передачи данных в RabbitMQ
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OfferAcceptedEvent {
    private Long offerId;
    private Long masterId;
    private Long requestId;
    private Long customerId;
    private String message;
}