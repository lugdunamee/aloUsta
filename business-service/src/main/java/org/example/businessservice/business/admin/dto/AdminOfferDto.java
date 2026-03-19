package org.example.businessservice.business.admin.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminOfferDto {
    private Long id;
    private Long masterId;
    private Long requestId;
    private String price;
    private String comment;
    private String proposedDate;
    private String proposedTime;
    private Boolean isAccepted;
}
