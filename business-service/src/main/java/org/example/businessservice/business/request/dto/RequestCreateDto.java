package org.example.businessservice.business.request.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestCreateDto {

    private String title;         // Сюда придет serviceType
    private String description;
    private @NotBlank String address;       // ДОБАВЬ
    private String preferredDate;  // ДОБАВЬ
    private String preferredTime;  // ДОБАВЬ
    private List<MultipartFile> images;



}