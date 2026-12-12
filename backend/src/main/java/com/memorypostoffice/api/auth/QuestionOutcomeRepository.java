package com.memorypostoffice.api.auth;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface QuestionOutcomeRepository extends JpaRepository<QuestionOutcome, UUID> {
    Optional<QuestionOutcome> findByUserIdAndRequestId(UUID userId, UUID requestId);
}
