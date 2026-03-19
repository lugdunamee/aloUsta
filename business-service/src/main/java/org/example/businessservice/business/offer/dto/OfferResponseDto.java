package org.example.businessservice.business.offer.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class OfferResponseDto {
    private Long id;
    private Long masterId;
    private String message;
    private Boolean isAccepted;
    private Long requestId;
    private String comment;     // Чтобы совпадало с offer.comment на фронте
    private String proposedDate; // Чтобы появились даты
    private String proposedTime; // Чтобы появилось время
    private String price;
}