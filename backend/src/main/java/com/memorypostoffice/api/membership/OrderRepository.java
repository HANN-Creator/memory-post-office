package com.memorypostoffice.api.membership;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface OrderRepository extends JpaRepository<PaymentOrder, UUID> {
    org.springframework.data.domain.Page<PaymentOrder> findByUserId(UUID userId, org.springframework.data.domain.Pageable pageable);
    Optional<PaymentOrder> findByIdAndUserId(UUID id, UUID userId);
    Optional<PaymentOrder> findByUserIdAndRequestId(UUID userId, UUID requestId);
}
