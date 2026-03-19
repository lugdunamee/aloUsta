package org.example.springboot3xv2.security.service.dao.repository;

import jakarta.transaction.Transactional;
import org.example.springboot3xv2.security.service.dao.entity.RefreshToken;
import org.example.springboot3xv2.security.service.dao.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    @Transactional
    void deleteByUser(User user);
    Optional<RefreshToken> findByToken(String token);
}
