package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "user_accounts")
public class UserAccount {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false, length = 60) public String name;
    @Column(nullable = false, unique = true, length = 254) public String email;
    @Column(nullable = false, length = 100) public String passwordHash;
    @Column(nullable = false) public Instant createdAt = Instant.now();
    protected UserAccount() {}
    public UserAccount(String name, String email, String passwordHash) { this.name = name; this.email = email; this.passwordHash = passwordHash; }
}
