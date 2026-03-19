package org.example.businessservice.business.offer.dao.repository;

import lombok.NonNull;
import org.example.businessservice.business.offer.dao.entity.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OfferRepository extends JpaRepository<@NonNull Offer, @NonNull Long> {
    @NonNull
    List<Offer> findAllByRequest_Id(@NonNull Long requestId);
    // Найти все предложения для конкретного заказа (чтобы клиент мог выбрать)
    @NonNull
    List<@NonNull Offer> findAllByRequestId(@NonNull Long requestId);

    // Найти все предложения, которые сделал конкретный мастер
    @NonNull
    List<@NonNull Offer> findAllByMasterId(@NonNull Long masterId);

    // Проверка: делал ли этот мастер уже предложение на этот заказ (защита от дублей)
    boolean existsByRequestIdAndMasterId(@NonNull Long requestId, @NonNull Long masterId);
    // Находим оффер и сразу подтягиваем связанный Request одним запросом
    @Query("SELECT o FROM Offer o JOIN FETCH o.request WHERE o.id = :id")
    Optional<Offer> findByIdWithRequest(@Param("id") Long id);
    boolean existsByRequest_IdAndMasterId(@NonNull Long requestId, @NonNull Long masterId);

}
