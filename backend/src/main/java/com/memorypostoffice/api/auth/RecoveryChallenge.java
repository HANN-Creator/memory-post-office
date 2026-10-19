package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "recovery_challenges")
public class RecoveryChallenge {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false, length = 254) public String email;
    @Column(nullable = false, length = 100) public String codeHash;
    @Column(nullable = false) public Instant expiresAt;
    @Column(nullable = false) public int attempts;
    @Column(nullable = false) public boolean used;
    protected RecoveryChallenge() {}
    public RecoveryChallenge(String email, String codeHash) { this.email = email; this.codeHash = codeHash; this.expiresAt = Instant.now().plusSeconds(600); }
}
