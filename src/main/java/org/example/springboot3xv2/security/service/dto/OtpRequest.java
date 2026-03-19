package org.example.springboot3xv2.security.service.dto;

import jakarta.validation.constraints.*;
import org.example.springboot3xv2.security.service.dao.constant.Roles;
import java.time.LocalDate;

public record OtpRequest(
        @NotBlank(message = "Username cannot be empty")
        String username,

        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+994(50|51|55|70|77|10|99)\\d{7}$", message = "Format: +994XXXXXXXXX")
        String phoneNumber,

        @NotBlank(message = "First name is required")
        String firstName,

        @NotBlank(message = "Last name is required")
        String lastName,

        @NotNull(message = "Birth date is required")
        @Past(message = "Birth date must be in the past")
        LocalDate birthDate,

        @NotNull(message = "Role is required")
        Roles role,

        @NotBlank(message = "Şifrə boş ola bilməз")
        @Size(min = 8, max = 32, message = "Şifrə ən azı 8 simvoldan ibarət olmalıdır")
        @Pattern(
                regexp = "^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d@$!%*#?&]{8,}$",
                message = "Şifrədə ən azı bir hərf və bir rəqəm olmalıdır"
        )
        String password,

        // --- НОВЫЕ ПОЛЯ ДЛЯ РАЗДЕЛЕНИЯ ПРОФИЛЕЙ ---
        // Мастеру нужны категория и зона, Клиенту — адрес.
        // Не ставим @NotBlank, так как они зависят от роли (одно из них будет null)
        String category,
        String serviceArea,
        String address
) { }