package org.example.businessservice.business.request.mapper;

import org.example.businessservice.business.request.dto.RequestCreateDto;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface RequestMapper {

    // Мы мапим ТОЛЬКО DTO. Все остальные аргументы (userId, images)
    // сервис будет обрабатывать отдельно.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "imageUrls", ignore = true)
    @Mapping(target = "userId", ignore = true)

    ServiceRequest toEntity( RequestCreateDto dto);
}