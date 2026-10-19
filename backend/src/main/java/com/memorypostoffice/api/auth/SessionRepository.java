package com.memorypostoffice.api.auth;

import java.time.Instant;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SessionRepository extends JpaRepository<LoginSession, String> {
    void deleteByUserId(UUID userId);
    void deleteByExpiresAtBefore(Instant now);
}
