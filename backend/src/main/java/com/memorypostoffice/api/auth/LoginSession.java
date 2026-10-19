package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "login_sessions")
public class LoginSession {
    @Id @Column(length = 64) public String tokenHash;
    @Column(nullable = false) public UUID userId;
    @Column(nullable = false) public Instant expiresAt;
    protected LoginSession() {}
    public LoginSession(String hash, UUID userId, Instant expiresAt) { this.tokenHash = hash; this.userId = userId; this.expiresAt = expiresAt; }
}
