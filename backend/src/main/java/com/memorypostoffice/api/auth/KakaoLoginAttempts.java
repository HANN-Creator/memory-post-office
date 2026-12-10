package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.memorypostoffice.api.auth.KakaoLoginAttempt.Status.*;

@Service
class KakaoLoginAttempts {
    record BrowserAttempt(KakaoLoginAttempt.Client client, KakaoLoginAttempt.Status previousStatus) {}

    private final KakaoLoginAttemptRepository attempts;
    private final AuthService auth;
    private final TokenService tokens;
    KakaoLoginAttempts(KakaoLoginAttemptRepository attempts, AuthService auth, TokenService tokens) {
        this.attempts = attempts;
        this.auth = auth;
        this.tokens = tokens;
    }

    @Transactional
    public void create(String state, String verifierHash, KakaoLoginAttempt.Client client) {
        attempts.deleteExpired(Instant.now());
        attempts.save(new KakaoLoginAttempt(tokens.hash(state), verifierHash, client));
    }

    @Transactional
    public BrowserAttempt claim(String state) {
        var attempt = activeAttempt(state);
        var previousStatus = attempt.status;
        if (previousStatus == STARTED) attempt.status = PROCESSING;
        return new BrowserAttempt(attempt.client, previousStatus);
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

    @Transactional(noRollbackFor = ApiException.class)
    public AuthDtos.SessionView redeem(String state, String verifier) {
        var attempt = verify(state, verifier);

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

    private KakaoLoginAttempt verify(String state, String verifier) {
        var attempt = activeAttempt(state);
        if (!MessageDigest.isEqual(
            attempt.verifierHash.getBytes(StandardCharsets.US_ASCII), tokens.hash(verifier).getBytes(StandardCharsets.US_ASCII))) {
            throw expired();
        }
        return attempt;
    }

    private KakaoLoginAttempt activeAttempt(String state) {
        return attempts.lockByStateHash(tokens.hash(state))
            .filter(attempt -> attempt.familyOwnerId == null && attempt.expiresAt.isAfter(Instant.now()))
            .orElseThrow(KakaoLoginAttempts::expired);
    }

    private static ApiException expired() {
        return new ApiException(HttpStatus.BAD_REQUEST, "KAKAO_ATTEMPT_INVALID", "로그인 요청을 확인할 수 없어요. 처음부터 다시 시도해 주세요.");
    }
}
