package com.memorypostoffice.api.activity;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AttemptRepository extends JpaRepository<ActivityAttempt, UUID> {
    Optional<ActivityAttempt> findByUserIdAndRequestId(UUID userId, UUID requestId);
    Page<ActivityAttempt> findByUserId(UUID userId, Pageable pageable);
    long countByUserIdAndCorrectTrue(UUID userId);
}
