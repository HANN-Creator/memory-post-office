package com.memorypostoffice.api.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "family_share_images")
class FamilyShareImage {
    @Id @GeneratedValue(strategy = GenerationType.UUID) UUID id;
    @Column(nullable = false) UUID ownerId;
    @Column(nullable = false) Instant createdAt;
    @Column(nullable = false) int width;
    @Column(nullable = false) int height;
    @Column(nullable = false) byte[] jpeg;

    protected FamilyShareImage() {}

    FamilyShareImage(UUID ownerId, Instant createdAt, int width, int height, byte[] jpeg) {
        this.ownerId = ownerId;
        this.createdAt = createdAt;
        this.width = width;
        this.height = height;
        this.jpeg = jpeg;
    }
}
