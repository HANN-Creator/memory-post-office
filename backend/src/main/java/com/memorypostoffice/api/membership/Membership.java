package com.memorypostoffice.api.membership;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name = "memberships")
public class Membership {
    @Id public UUID userId;
    @Column(nullable = false) public Instant validUntil;
    protected Membership() {}
    public Membership(UUID userId, Instant until) { this.userId = userId; this.validUntil = until; }
}
