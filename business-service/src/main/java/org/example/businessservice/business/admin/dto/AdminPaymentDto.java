package org.example.businessservice.business.admin.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class AdminPaymentDto {
    private Long id;
    private Long requestId;
    private Long offerId;
    private Long customerId;
    private Long masterId;
    private BigDecimal amount;
    private String status;
    private LocalDateTime createdAt;
}
