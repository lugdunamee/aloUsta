package org.example.businessservice.business.admin.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class AdminRequestDetailDto {
    private Long id;
    private String title;
    private String description;
    private String address;
    private String status;
    private Long userId;
    private String preferredDate;
    private String preferredTime;
    private List<String> imageUrls;
    private int offerCount;
    // Offers связанные с этим request
    private List<AdminOfferDto> offers;
}
