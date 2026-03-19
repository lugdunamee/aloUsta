package org.example.springboot3xv2.security.service.dao.repository;

import org.example.springboot3xv2.security.service.dao.entity.User;
import org.jspecify.annotations.NonNull;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<@NonNull User, @NonNull Long> {

    // Оптимизированный поиск для Login: подгружаем роль и профиль за ОДИН запрос
    @EntityGraph(attributePaths = {"role", "masterProfile"})
    @Query("SELECT u FROM User u WHERE u.email = :identifier OR u.username = :identifier")
    Optional<@NonNull User> findByEmailOrUsernameWithProfile(@Param("identifier") String identifier);

    // Стандартные проверки существования
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByPhoneNumber(String phoneNumber);
    long countByRole(org.example.springboot3xv2.security.service.dao.constant.Roles role);
    // Поиск по Email (например, для шага верификации OTP)
    Optional<@NonNull User> findByEmail(String email);

    // Сохраняем твои текущие методы с EntityGraph для ролей
    @EntityGraph(attributePaths = {"role"})
    Optional<@NonNull User> findByUsername(String username);

    @EntityGraph(attributePaths = {"role"})
    Optional<@NonNull User> findByEmailOrUsername(String email, String username);
}