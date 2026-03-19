package org.example.businessservice.business.client;

public record UserExternalDto(
        String firstName,
        String lastName,
        String phone,
        String rating
) {}