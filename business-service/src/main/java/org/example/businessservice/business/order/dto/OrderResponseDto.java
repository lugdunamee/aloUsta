package org.example.businessservice.business.order.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
public class OrderResponseDto {
    private Long orderId;
    private Long requestId;
    private Long masterId;
    private String status;
    private LocalDateTime createdAt;
}