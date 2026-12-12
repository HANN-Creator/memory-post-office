package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "user_accounts")
public class UserAccount {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false, length = 60) public String name;
    @Column(unique = true, length = 20) public String username;
    @Column(unique = true, length = 254) public String email;
    @Column(length = 100) public String passwordHash;
    @Column(unique = true) public Long kakaoId;
    @Enumerated(EnumType.STRING) @Column(name = "account_role", nullable = false, length = 20)
    public AccountRole role = AccountRole.LEGACY;
    public UUID centerId;
    @Column(length = 11) String phone;
    @Column(length = 60) String loginName;
    @Column(nullable = false) public Instant createdAt = Instant.now();
    protected UserAccount() {}
    public UserAccount(String name, String username, String email, String passwordHash) { this.name = name; this.username = username; this.email = email; this.passwordHash = passwordHash; }
    public UserAccount(long kakaoId, String name) { this.kakaoId = kakaoId; this.name = name; }
}
