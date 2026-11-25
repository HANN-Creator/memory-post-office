package com.memorypostoffice.api.auth;

import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

interface KakaoLoginAttemptRepository extends JpaRepository<KakaoLoginAttempt, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from KakaoLoginAttempt a where a.stateHash = :stateHash")
    Optional<KakaoLoginAttempt> lockByStateHash(@Param("stateHash") String stateHash);

    @Modifying
    @Query("delete from KakaoLoginAttempt a where a.expiresAt <= :now")
    int deleteExpired(@Param("now") Instant now);
}
