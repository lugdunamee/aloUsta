package org.example.businessservice.business.offer.mapper;

import org.example.businessservice.business.offer.dao.entity.Offer;
import org.example.businessservice.business.offer.dto.OfferResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OfferMapper {

    // Превращаем Entity в DTO для выдачи клиенту
    OfferResponseDto toDto(Offer offer);

    // Автоматически превращаем список Entity в список DTO
    List<OfferResponseDto> toDtoList(List<Offer> offers);
}