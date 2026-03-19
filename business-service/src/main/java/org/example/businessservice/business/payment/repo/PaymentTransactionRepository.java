package org.example.businessservice.business.payment.repo;

import lombok.NonNull;
import org.example.businessservice.business.payment.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentTransactionRepository extends JpaRepository<@NonNull PaymentTransaction,@NonNull Long> {
}
