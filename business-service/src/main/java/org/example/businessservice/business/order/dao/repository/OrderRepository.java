package org.example.businessservice.business.order.dao.repository;
import lombok.NonNull;
import org.example.businessservice.business.order.dao.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<@NonNull Order, @NonNull Long> {

    // Найти все активные заказы конкретного клиента
    List<Order> findAllByClientId(Long clientId);
    @Query("SELECT o FROM Order o " +
            "JOIN FETCH o.offer off " +
            "JOIN FETCH off.request " +
            "WHERE o.id = :id")
    Optional<Order> findByIdWithDetails(@Param("id") Long id);

    // Список заказов клиента со всеми вложенными данными (для истории заказов)
    @Query("SELECT o FROM Order o " +
            "JOIN FETCH o.offer off " +
            "JOIN FETCH off.request " +
            "WHERE o.clientId = :clientId")
    List<Order> findAllByClientIdWithDetails(@Param("clientId") Long clientId);
}
