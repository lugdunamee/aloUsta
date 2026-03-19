package org.example.businessservice.business.admin.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminRequestDto {
    private Long id;
    private String title;
    private String description;
    private String address;
    private String status;
    private Long userId;
    private int offerCount;
    private String preferredDate;
    private String preferredTime;
}
