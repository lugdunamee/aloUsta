package org.example.springboot3xv2.security.service.admin.initializer;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.dao.entity.User;
import org.example.springboot3xv2.security.service.dao.repository.UserRepository;
import org.example.springboot3xv2.security.service.dao.constant.Roles;
import org.example.springboot3xv2.security.service.services.OtpService;
import org.example.springboot3xv2.security.service.services.RabbitMqProducer;
import org.jspecify.annotations.Nullable; // Важно импортировать это
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
@Log4j2
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final RabbitMqProducer rabbitMqProducer;
    @Override
    // Аннотация ставится именно здесь, чтобы JSpecify был доволен,
    // а Java видела стандартный массив String[]
    public void run(String @Nullable ... args) {
        String adminEmail = "aslanmammadov1992@gmail.com";
        if (userRepository.countByRole(Roles.ROLE_ADMIN) == 0) {

            User superAdmin = User.builder()
                    .username("superadmin")
                    .firstName("Aslan")
                    .lastName("Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("admin12345"))
                    .role(Roles.ROLE_ADMIN)
                    .isVerified(true)
                    .build();

            userRepository.save(superAdmin);
            log.info("✅ СИСТЕМА: Создан дефолтный админ: {}", adminEmail);
            String magicToken = java.util.UUID.randomUUID().toString();

            // Сохраняем в Redis (на 30 минут)
            otpService.saveAdminMagicToken(adminEmail, magicToken);

            // Формируем ссылку (через порт Гейтвея 9091)
            String magicLink = "http://localhost:9091/api/v1/users/admin/magic-login?token=" + magicToken;

            // Отправляем в RabbitMQ (нужно вызвать твой метод уведомления)
            // Допустим, мы адаптируем существующий или создадим новый:
            rabbitMqProducer.sendOtpMessage(adminEmail, magicLink);

            // Выводим в консоль, чтобы ты мог сразу кликнуть при старте
            log.warn("🚀 МАГИЧЕСКАЯ ССЫЛКА ДЛЯ АДМИНА: {}", magicLink);  }

    }

}