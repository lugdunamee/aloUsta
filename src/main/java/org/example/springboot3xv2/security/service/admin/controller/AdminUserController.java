package org.example.springboot3xv2.security.service.admin.controller;

import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.example.springboot3xv2.security.service.dao.entity.MasterProfile;
import org.example.springboot3xv2.security.service.dao.entity.User;
import org.example.springboot3xv2.security.service.dao.repository.MasterProfileRepository;
import org.example.springboot3xv2.security.service.dao.repository.UserRepository;
import org.example.springboot3xv2.security.service.admin.dto.AdminUserDto;
import org.example.springboot3xv2.security.service.dto.UserResponse;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Log4j2
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
public class AdminUserController {
    private final org.example.springboot3xv2.security.service.services.AuthService authService;
    private final UserRepository userRepository;
    private final MasterProfileRepository masterProfileRepository;

    // GET /api/v1/users/admin/all — все пользователи
    @GetMapping("/admin/all")
    public ResponseEntity<@NonNull List<AdminUserDto>> getAllUsers() {
        List<AdminUserDto> users = userRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    // GET /api/v1/users/admin/masters — только мастера
    @GetMapping("/admin/masters")
    public ResponseEntity<@NonNull List<AdminUserDto>> getMasters() {
        List<AdminUserDto> masters = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null &&
                        u.getRole().name().equals("ROLE_MASTER"))
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(masters);
    }

    // GET /api/v1/users/admin/customers — только клиенты
    @GetMapping("/admin/customers")
    public ResponseEntity<@NonNull List<AdminUserDto>> getCustomers() {
        List<AdminUserDto> customers = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null &&
                        u.getRole().name().equals("ROLE_CUSTOMER"))
                .map(this::toDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(customers);
    }

    // GET /api/v1/users/{id} — пользователь по ID (уже используется UserClient в business-service)
    @GetMapping("/{id}")
    public ResponseEntity<@NonNull AdminUserDto> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(this::toDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/v1/users/admin/{id}/block — заблокировать (isVerified = false)
    @PutMapping("/admin/{id}/block")
    public ResponseEntity<@NonNull String> blockUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setVerified(false);
            userRepository.save(user);
            log.info("Admin blocked user ID: {}", id);
            return ResponseEntity.ok("İstifadəçi bloklandı");
        }).orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/v1/users/admin/{id}/unblock — разблокировать
    @PutMapping("/admin/{id}/unblock")
    public ResponseEntity<@NonNull String> unblockUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            user.setVerified(true);
            userRepository.save(user);
            log.info("Admin unblocked user ID: {}", id);
            return ResponseEntity.ok("İstifadəçi aktivləşdirildi");
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/v1/users/admin/{id}
    @DeleteMapping("/admin/{id}")
    public ResponseEntity<@NonNull String> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) return ResponseEntity.notFound().build();
        userRepository.deleteById(id);
        log.info("Admin deleted user ID: {}", id);
        return ResponseEntity.ok("İstifadəçi silindi");
    }

    // ─── mapper ───────────────────────────────────────────────────
    private AdminUserDto toDto(User user) {
        var profileOpt = masterProfileRepository.findByUserId(user.getId());
        return AdminUserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole() != null ? user.getRole().name() : null)
                .isVerified(user.isVerified())
                .category(profileOpt.map(MasterProfile::getCategory).orElse(null))
                .serviceArea(profileOpt.map(MasterProfile::getServiceArea).orElse(null))
                .address(profileOpt.map(MasterProfile::getAddress).orElse(user.getAddress()))
                .build();
    }
    @PatchMapping("/admin/{id}/make-admin")
    public ResponseEntity<@NonNull String> makeAdmin(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            // Используем твой Enum Roles
            user.setRole(org.example.springboot3xv2.security.service.dao.constant.Roles.ROLE_ADMIN);
            userRepository.save(user);
            log.warn("Admin status granted to user ID: {} by current admin", id);
            return ResponseEntity.ok("İstifadəçi indi admindir");
        }).orElse(ResponseEntity.notFound().build());
    }
    @GetMapping("/admin/magic-login")
    public ResponseEntity<UserResponse> adminMagicLogin(
            @RequestBody Map<String, String> request,
            HttpServletResponse response) {

        String magicToken = request.get("token");
        if (magicToken == null || magicToken.isEmpty()) {
            throw new IllegalArgumentException("Magic token boş ola bilməz");
        }

        // Вызываем тот самый метод, который "never used"
        UserResponse authResponse = authService.loginByMagic(magicToken, response);

        return ResponseEntity.ok(authResponse);
    }
}
