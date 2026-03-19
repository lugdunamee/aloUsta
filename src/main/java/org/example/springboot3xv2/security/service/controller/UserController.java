package org.example.springboot3xv2.security.service.controller;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.dto.OtpRequest;
import org.example.springboot3xv2.security.service.dto.RefreshTokenRequest;
import org.example.springboot3xv2.security.service.dto.UserResponse;
import org.example.springboot3xv2.security.service.services.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Log4j2
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    // Путь изменен для совпадения с Register.tsx
    @PostMapping(value = "/request-otp", consumes = "application/json")
    public ResponseEntity<?> sendOtp(@RequestBody @Valid OtpRequest request) {
        authService.requestOtp(request);
        return ResponseEntity.ok(Map.of("message", "OTP kodu göndərildi"));
    }
    @PostMapping("/refresh")
    public ResponseEntity<?> refreshTokens(@RequestBody RefreshTokenRequest request, HttpServletResponse response) {

        return ResponseEntity.ok(authService.refreshTokens(request.refreshToken(), response));
    }
    @PostMapping(value = "/register", consumes = "application/json")
    public UserResponse registerFromJson(@RequestBody Map<String, String> body, HttpServletResponse response) {
        return authService.register(body.get("email"), body.get("otpCode"), response);
    }

    @PostMapping(value = "/login", consumes = "application/json")
    public UserResponse login(@RequestBody Map<String, String> body, HttpServletResponse response) {
        return authService.login(body, response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        authService.sendForgotPasswordOtp(body);
        return ResponseEntity.ok(Map.of("message", "Bərpa kodu göndərildi"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        authService.resetPassword(body);
        return ResponseEntity.ok(Map.of("message", "Şifrə uğurla dəyişdirildi"));
    }
}