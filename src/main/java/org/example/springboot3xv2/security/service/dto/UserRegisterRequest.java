package org.example.springboot3xv2.security.service.dto;

import jakarta.validation.constraints.*;
import org.example.springboot3xv2.security.service.dao.constant.Roles;
import java.time.LocalDate;

public record UserRegisterRequest(
        @NotBlank(message = "Username cannot be empty")
        @Size(min = 3, max = 20, message = "Username must be between 3 and 20 characters")
        String username,

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        String password,

        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+994(50|51|55|70|77|10|99)\\d{7}$",
                message = "Format must be +994XXXXXXXXX")
        String phoneNumber,

        @NotBlank(message = "First name is required")
        String firstName,

        @NotBlank(message = "Last name is required")
        String lastName,

        @NotNull(message = "Birth date is required")
        @Past(message = "Birth date must be in the past")
        LocalDate birthDate,

        @NotBlank(message = "OTP code is required")
        String otpCode,

        @NotNull(message = "Role is required")
        Roles role
) { }