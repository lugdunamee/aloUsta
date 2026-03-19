package org.example.springboot3xv2.security.service.mapper;

import org.example.springboot3xv2.security.service.dao.entity.User;
import org.example.springboot3xv2.security.service.dto.OtpRequest;
import org.example.springboot3xv2.security.service.dto.UserResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {

    // Добавляем маппинг для OtpRequest, который мы достаем из Redis
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true) // Пароль зашифруем вручную в AuthService
    @Mapping(target = "isVerified", constant = "true")
    User toEntity(OtpRequest request);

    // Маппинг для ответа пользователю
    @Mapping(target = "role", expression = "java(user.getRole().name())")
    @Mapping(target = "token", ignore = true) // Токен добавим в AuthService
    UserResponse toResponse(User user);
}