package com.memorypostoffice.api.activity;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AttemptRepository extends JpaRepository<ActivityAttempt, UUID> {
    Optional<ActivityAttempt> findByUserIdAndRequestId(UUID userId, UUID requestId);
    Optional<ActivityAttempt> findFirstByUserIdAndExerciseIdInOrderByCreatedAtDescIdDesc(UUID userId, Collection<String> exerciseIds);
    Page<ActivityAttempt> findByUserId(UUID userId, Pageable pageable);
    long countByUserIdAndCorrectTrue(UUID userId);
}
