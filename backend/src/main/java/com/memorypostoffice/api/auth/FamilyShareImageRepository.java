package com.memorypostoffice.api.auth;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface FamilyShareImageRepository extends JpaRepository<FamilyShareImage, UUID> {
    interface Dimensions {
        int getWidth();
        int getHeight();
    }

    long countByOwnerIdAndCreatedAtGreaterThanEqual(UUID ownerId, Instant cutoff);

    @Modifying
    @Query("delete from FamilyShareImage image where image.createdAt < :cutoff")
    void deleteExpired(Instant cutoff);

    Optional<Dimensions> findByIdAndOwnerIdAndCreatedAtGreaterThanEqual(UUID id, UUID ownerId, Instant cutoff);
    Optional<FamilyShareImage> findByIdAndCreatedAtGreaterThanEqual(UUID id, Instant cutoff);
}
