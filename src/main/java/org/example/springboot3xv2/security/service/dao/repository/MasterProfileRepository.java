package org.example.springboot3xv2.security.service.dao.repository;

import org.example.springboot3xv2.security.service.dao.entity.MasterProfile;
import org.jspecify.annotations.NonNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MasterProfileRepository extends JpaRepository<@NonNull MasterProfile, @NonNull Long> {
    // Здесь можно будет добавить поиск мастеров по категориям в будущем
    Optional<MasterProfile> findByUserId(Long userId);
}