package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "kakao_login_attempts")
class KakaoLoginAttempt {
    enum Client { web, app }
    enum Status { STARTED, PROCESSING, READY, CANCELLED, FAILED }
    enum FamilyPurpose {
        receive("friends"), send("friends,talk_message");

        final String scope;
        FamilyPurpose(String scope) { this.scope = scope; }
    }

    @Id @Column(length = 64) String stateHash;
    @Column(nullable = false, length = 64) String verifierHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 8) Client client;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16) Status status;
    @Column(nullable = false) Instant expiresAt;
    Long kakaoId;
    @Column(length = 60) String nickname;
    UUID familyOwnerId;
    @Enumerated(EnumType.STRING) @Column(length = 8) FamilyPurpose familyPurpose;
    @Column(length = 8192) String familyCredentials;
    @Column(length = 40) String familyError;

    protected KakaoLoginAttempt() {}

    KakaoLoginAttempt(String stateHash, String verifierHash, Client client) {
        this.stateHash = stateHash;
        this.verifierHash = verifierHash;
        this.client = client;
        this.status = Status.STARTED;
        this.expiresAt = Instant.now().plusSeconds(600);
    }
}
