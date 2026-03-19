package org.example.springboot3xv2.security.service.dto;

import lombok.Builder;

@Builder
public record UserResponse(
        Long id,
        String username,
        String email,
        String firstName,
        String lastName,
        String role,
        String token,
        // Новые поля для мастера/клиента
        String category,
        String area,
        String address,
         String redirectUrl,
         String refreshToken
) { }