package com.memorypostoffice.api.walk;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface WalkRepository extends JpaRepository<WalkRecord, UUID> {
    Optional<WalkRecord> findByUserIdAndRequestId(UUID userId, UUID requestId);
    Page<WalkRecord> findByUserId(UUID userId, Pageable pageable);
    long countByUserId(UUID userId);
}
