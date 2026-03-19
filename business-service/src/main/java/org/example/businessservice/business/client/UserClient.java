package org.example.businessservice.business.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
// name = "auth-service" берется из spring.application.name твоего модуля безопасности
@FeignClient(name = "auth-service")
public interface UserClient {

    // Путь должен соответствовать тому, как он прописан в контроллере auth-service
    // Обычно это /auth/api/v1/users/{id} или просто /api/v1/users/{id}
    @GetMapping("/api/v1/users/{id}")
    UserExternalDto getUserById(@PathVariable("id") Long id);
}