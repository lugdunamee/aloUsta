package org.example.businessservice.business.request.repository;

import lombok.NonNull;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.example.businessservice.business.request.constant.RequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceRequestRepository extends JpaRepository<@NonNull ServiceRequest, @NonNull Long> {

    @NonNull
    List<ServiceRequest> findAllByUserId(@NonNull Long userId);

    @NonNull
    List<ServiceRequest> findAllByStatus(@NonNull RequestStatus status);

    @Query("SELECT r FROM ServiceRequest r LEFT JOIN FETCH r.imageUrls WHERE r.id = :id")
    Optional<ServiceRequest> findByIdWithImages(@Param("id") Long id);

    // --- ПАГИНАЦИЯ ДЛЯ МАСТЕРА ---
    @Query(value = "SELECT DISTINCT r FROM ServiceRequest r LEFT JOIN FETCH r.imageUrls",
            countQuery = "SELECT count(r) FROM ServiceRequest r")

    Page<@NonNull ServiceRequest> findAllWithImages(Pageable pageable);@Query(value = "SELECT DISTINCT r FROM ServiceRequest r LEFT JOIN FETCH r.imageUrls WHERE r.userId = :userId",
            countQuery = "SELECT count(r) FROM ServiceRequest r WHERE r.userId = :userId")
    Page<@NonNull  ServiceRequest> findAllByUserId(@Param("userId") Long userId, Pageable pageable);


}