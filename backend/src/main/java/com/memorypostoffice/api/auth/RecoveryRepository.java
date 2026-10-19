package com.memorypostoffice.api.auth;

import java.util.Optional;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface RecoveryRepository extends JpaRepository<RecoveryChallenge, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select r from RecoveryChallenge r where r.id = :id")
    Optional<RecoveryChallenge> lockById(@Param("id") UUID id);
}
