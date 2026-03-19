package org.example.springboot3xv2.security.service.dto;

import jakarta.validation.constraints.*;

public record ConfirmRegisterRequest(
        @NotBlank(message = "Email boş ola bilməz")
        @Email(message = "Düzgün email formatı daxil edin")
        String email,
        @NotBlank(message = "OTP kodu boş ola bilməz")
        String otpCode
) { }