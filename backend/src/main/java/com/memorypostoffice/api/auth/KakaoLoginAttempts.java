package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.UUID;
import java.util.Objects;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.memorypostoffice.api.auth.KakaoLoginAttempt.Status.*;

@Service
class KakaoLoginAttempts {
    record Claimed(KakaoLoginAttempt.Client client, UUID ownerId, KakaoLoginAttempt.FamilyPurpose purpose) {}

    private final KakaoLoginAttemptRepository attempts;
    private final AuthService auth;
    private final TokenService tokens;
    private final KakaoFamilyService family;
    private final KakaoFamilyCredentials credentials;

    KakaoLoginAttempts(KakaoLoginAttemptRepository attempts, AuthService auth, TokenService tokens,
        KakaoFamilyService family, KakaoFamilyCredentials credentials) {
        this.attempts = attempts;
        this.auth = auth;
        this.tokens = tokens;
        this.family = family;
        this.credentials = credentials;
    }

    @Transactional
    public void create(String state, String verifierHash, KakaoLoginAttempt.Client client,
        UUID owner, KakaoLoginAttempt.FamilyPurpose purpose) {
        attempts.deleteExpired(Instant.now());
        var attempt = new KakaoLoginAttempt(tokens.hash(state), verifierHash, client);
        attempt.familyOwnerId = owner;
        attempt.familyPurpose = purpose;
        attempts.save(attempt);
    }

    @Transactional
    public Claimed claim(String state) {
        var attempt = activeAttempt(state);
        if (attempt.status != STARTED) throw expired();
        attempt.status = PROCESSING;
        return new Claimed(attempt.client, attempt.familyOwnerId, attempt.familyPurpose);
    }

    @Transactional
    public void complete(String state, KakaoLoginAttempt.Status status, KakaoLoginGateway.Profile profile) {
        var attempt = activeAttempt(state);
        if (attempt.status != PROCESSING) throw expired();
        attempt.status = status;
        if (profile != null) {
            attempt.kakaoId = profile.id();
            attempt.nickname = profile.nickname();
        }
    }

    @Transactional
    public void completeFamily(String state, KakaoLoginAttempt.Status status, KakaoLoginGateway.Grant grant, String failure) {
        var attempt = activeAttempt(state);
        if (attempt.status != PROCESSING || attempt.familyOwnerId == null) throw expired();
        attempt.status = status;
        attempt.familyError = failure;
        if (grant != null) {
            attempt.kakaoId = grant.kakaoId();
            if (attempt.familyPurpose == KakaoLoginAttempt.FamilyPurpose.send) {
                attempt.familyCredentials = credentials.seal(attempt.familyOwnerId, grant.credentials());
            }
        }
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthDtos.SessionView redeem(String state, String verifier) {
        var attempt = verify(state, verifier, null);

        switch (attempt.status) {
            case READY -> {
                attempts.delete(attempt);
                return auth.loginWithKakao(attempt.kakaoId, attempt.nickname);
            }
            case CANCELLED -> {
                attempts.delete(attempt);
                throw new ApiException(HttpStatus.BAD_REQUEST, "KAKAO_CANCELLED", "카카오 로그인을 취소했어요.");
            }
            case FAILED -> {
                attempts.delete(attempt);
                throw new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_LOGIN_FAILED", "카카오 로그인을 마치지 못했어요. 다시 시도해 주세요.");
            }
            default -> throw expired();
        }
    }

    @Transactional(noRollbackFor = ApiException.class)
    public KakaoFamilyService.Settings redeemFamily(String state, String verifier, UUID owner) {
        var attempt = verify(state, verifier, owner);
        switch (attempt.status) {
            case READY -> {
                attempts.delete(attempt);
                return family.applyConsent(owner, attempt.kakaoId, attempt.familyPurpose, attempt.familyCredentials);
            }
            case CANCELLED -> {
                attempts.delete(attempt);
                throw new ApiException(HttpStatus.BAD_REQUEST, "KAKAO_CANCELLED", "가족 알림 연결을 취소했어요.");
            }
            case FAILED -> {
                attempts.delete(attempt);
                if ("KAKAO_FAMILY_CONSENT_REQUIRED".equals(attempt.familyError)) throw KakaoLoginGateway.consentRequired();
                throw new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_FAMILY_CONNECT_FAILED", "카카오 동의를 확인하지 못했어요. 친구 목록·메시지 설정을 확인하고 다시 시도해 주세요.");
            }
            default -> throw expired();
        }
    }

    private KakaoLoginAttempt verify(String state, String verifier, UUID owner) {
        var attempt = activeAttempt(state);
        if (!Objects.equals(owner, attempt.familyOwnerId) || !MessageDigest.isEqual(
            attempt.verifierHash.getBytes(StandardCharsets.US_ASCII), tokens.hash(verifier).getBytes(StandardCharsets.US_ASCII))) {
            throw expired();
        }
        return attempt;
    }

    private KakaoLoginAttempt activeAttempt(String state) {
        return attempts.lockByStateHash(tokens.hash(state))
            .filter(attempt -> attempt.expiresAt.isAfter(Instant.now())).orElseThrow(KakaoLoginAttempts::expired);
    }

    private static ApiException expired() {
        return new ApiException(HttpStatus.BAD_REQUEST, "KAKAO_ATTEMPT_INVALID", "로그인 요청을 확인할 수 없어요. 처음부터 다시 시도해 주세요.");
    }
}
