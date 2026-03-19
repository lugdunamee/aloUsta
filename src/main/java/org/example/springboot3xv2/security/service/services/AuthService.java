package org.example.springboot3xv2.security.service.services;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;
import org.example.springboot3xv2.security.service.component.utils.JwtUtils;
import org.example.springboot3xv2.security.service.dao.constant.Roles;
import org.example.springboot3xv2.security.service.dao.entity.MasterProfile;
import org.example.springboot3xv2.security.service.dao.entity.User;
import org.example.springboot3xv2.security.service.dao.repository.MasterProfileRepository;
import org.example.springboot3xv2.security.service.dao.repository.UserRepository;
import org.example.springboot3xv2.security.service.dto.OtpRequest;
import org.example.springboot3xv2.security.service.dto.UserResponse;
import org.example.springboot3xv2.security.service.exeption.UserAlreadyExistsException;
import org.example.springboot3xv2.security.service.mapper.UserMapper;
import org.example.springboot3xv2.security.service.dao.repository.RefreshTokenRepository;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    private final MasterProfileRepository masterProfileRepository;
    private final OtpService otpService;
    private final RabbitMqProducer rabbitMqProducer;
    private final JwtUtils jwtUtils;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    // Константа времени жизни refresh токена (7 дней)
    private static final long REFRESH_TOKEN_DURATION_MS = 604800000L;

    public void requestOtp(@NonNull OtpRequest request) {
        log.info("🔍 [AUTH] OTP yoxlanılır: {}", request.email());
        if (request.role() == Roles.ROLE_ADMIN) throw new IllegalArgumentException("Admin qeydiyyatdan keçə bilməz!");

        long age = ChronoUnit.YEARS.between(request.birthDate(), LocalDate.now());
        if (age < 18) throw new IllegalArgumentException("Qeydiyyat üçün minimum 18 yaşınız olmalıdır");

        if (userRepository.existsByEmail(request.email()) || userRepository.existsByUsername(request.username())) {
            throw new UserAlreadyExistsException("Email və ya Username artıq istifadə olunur");
        }
        otpService.savePendingData(request.email(), request);
        String otp = otpService.generateAndSaveOtp(request);

        rabbitMqProducer.sendOtpMessage(request.email(), otp);
    }

    @Transactional
    public @NonNull UserResponse register(@NonNull String email, @NonNull String otpCode, @Nullable HttpServletResponse response) {
        OtpRequest pendingData = otpService.getPendingData(email);
        if (pendingData == null) throw new IllegalArgumentException("Vaxt bitib (5 dəq)");

        if (!otpService.validateOtp(email, otpCode)) {
            throw new IllegalArgumentException("OTP kodu yanlışdır");
        }

        User user = userMapper.toEntity(pendingData);
        user.setPassword(passwordEncoder.encode(pendingData.password()));
        user.setVerified(true);
        user.setAddress(pendingData.address());
        User savedUser = userRepository.save(user);

        if (pendingData.role() == Roles.ROLE_MASTER) {
            MasterProfile profile = MasterProfile.builder()
                    .user(savedUser)
                    .category(pendingData.category())
                    .serviceArea(pendingData.serviceArea())
                    .address(pendingData.address())
                    .build();
            masterProfileRepository.save(profile);
            log.info("✅ [AUTH] Usta profili yaradıldı: {}", email);
        }

        otpService.clear(email);
        rabbitMqProducer.sendRegistrationEvent(savedUser.getEmail());

        return createAuthResponse(savedUser, response);
    }

    public void sendForgotPasswordOtp(@NonNull Map<String, String> body) {
        log.info("===> Попытка сброса пароля для email: {}", body.get("email"));
        String email = body.get("email");
        if (email == null) throw new IllegalArgumentException("Email boş ola bilməз");

        if (!userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("İstifadəçi tapılmadı");
        }

        String otp = otpService.generateAndSaveOtpForEmail(email);
        rabbitMqProducer.sendOtpMessage(email, otp);
    }

    @Transactional
    public void resetPassword(@NonNull Map<String, String> body) {
        String email = body.get("email");
        String otpCode = body.get("otpCode");
        String newPassword = body.get("newPassword");

        if (!otpService.validateOtp(email, otpCode)) {
            throw new IllegalArgumentException("OTP kodu yanlışdır");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("İstifadəçi tapılmadı"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        otpService.clear(email);
    }

    @Transactional
    public @NonNull UserResponse login(@NonNull Map<String, String> loginData, @Nullable HttpServletResponse response) {
        String identifier = loginData.getOrDefault("email", loginData.get("username"));
        User user = userRepository.findByEmailOrUsernameWithProfile(identifier)
                .orElseThrow(() -> new IllegalArgumentException("İstifadəçi tapılmadı"));

        if (!passwordEncoder.matches(loginData.get("password"), user.getPassword())) {
            throw new IllegalArgumentException("Şifrə yanlışdır");
        }
        return createAuthResponse(user, response);
    }

    // --- РЕФАКТОРИНГ: Вынесли логику создания refresh токена ---
    private org.example.springboot3xv2.security.service.dao.entity.RefreshToken createOrUpdateRefreshToken(User user) {
        // Удаляем старый токен, если он есть
        refreshTokenRepository.deleteByUser(user);
        refreshTokenRepository.flush();

        String newRefreshToken = UUID.randomUUID().toString();
        org.example.springboot3xv2.security.service.dao.entity.RefreshToken rt =
                org.example.springboot3xv2.security.service.dao.entity.RefreshToken.builder()
                        .token(newRefreshToken)
                        .user(user)
                        .expiryDate(Instant.now().plusMillis(REFRESH_TOKEN_DURATION_MS))
                        .build();
        return refreshTokenRepository.save(rt);
    }

    // --- РЕФАКТОРИНГ: Вынесли логику установки куки ---
    private void setJwtCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("jwt", token);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 60 * 60); // 7 дней
        response.addCookie(cookie);
    }

    private UserResponse createAuthResponse(User user, HttpServletResponse response) {
        // 1. Генерируем access token
        String accessToken = jwtUtils.generateToken(user.getUsername(), user.getId(),user.getRole());

        // 2. Используем рефакторинг метод
        org.example.springboot3xv2.security.service.dao.entity.RefreshToken rt = createOrUpdateRefreshToken(user);

        // 3. Устанавливаем куку
        if (response != null) {
            setJwtCookie(response, accessToken);
        }

        String redirectUrl = user.getRole() == Roles.ROLE_MASTER ? "/master-dashboard" : "/customer-dashboard";

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .token(accessToken)
                .refreshToken(rt.getToken())
                .address(user.getAddress())
                .redirectUrl(redirectUrl)
                .build();
    }

    @Transactional
    public UserResponse refreshTokens(String requestRefreshToken, HttpServletResponse response) {
        return refreshTokenRepository.findByToken(requestRefreshToken)
                .map(token -> {
                    if (token.getExpiryDate().isBefore(Instant.now())) {
                        refreshTokenRepository.delete(token);
                        throw new RuntimeException("Refresh token expired");
                    }
                    return token;
                })
                .map(token -> {
                    User user = token.getUser();

                    // 1. Генерируем новый Access Token
                    String newAccessToken = jwtUtils.generateToken(user.getUsername(), user.getId(),user.getRole());

                    // 2. Используем рефакторинг метод для ротации refresh токена
                    org.example.springboot3xv2.security.service.dao.entity.RefreshToken newRt = createOrUpdateRefreshToken(user);

                    // 3. Обновляем Cookie
                    if (response != null) {
                        setJwtCookie(response, newAccessToken);
                    }

                    return UserResponse.builder()
                            .id(user.getId())
                            .username(user.getUsername())
                            .token(newAccessToken)
                            .refreshToken(newRt.getToken())
                            .build();
                })
                .orElseThrow(() -> new RuntimeException("Refresh token not found"));
    }
    public UserResponse loginByMagic(String token, HttpServletResponse response) {
        // Вызываем твой новый метод в OtpService
        String email = otpService.getEmailByAdminToken(token);

        if (email == null) {
            throw new SecurityException("Linkin vaxtı bitib və ya artıq istifadə olunub!");
        }

        // Ищем админа в базе
        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new SecurityException("Admin tapılmadı!"));

        // Генерируем полноценный JWT и AuthResponse
        return createAuthResponse(admin, response);
    }
}