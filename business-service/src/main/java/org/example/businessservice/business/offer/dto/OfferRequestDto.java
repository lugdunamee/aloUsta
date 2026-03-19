package org.example.businessservice.business.offer.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OfferRequestDto {
    private  String price;
    private  String comment;


    @JsonProperty("proposedDate") // Явно говорим принимать это имя
    private String proposedDate;

    @JsonProperty("proposedTime") // Явно говорим принимать это имя
    private String proposedTime;
}