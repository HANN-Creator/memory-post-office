package com.memorypostoffice.api.auth;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface FamilyShareImageRepository extends JpaRepository<FamilyShareImage, UUID> {
    Optional<FamilyShareImage> findByIdAndCreatedAtGreaterThanEqual(UUID id, Instant cutoff);
}
