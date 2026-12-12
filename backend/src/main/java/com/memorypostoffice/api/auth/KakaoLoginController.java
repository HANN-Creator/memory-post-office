package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.legacy-auth-enabled", havingValue = "true")
@RestController
@RequestMapping("/api/v1/auth/kakao")
class KakaoLoginController {
    private static final MediaType BROWSER_HTML = new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8);
    private static final int MAX_BROWSER_RETRIES = 20;
    private static final String STATE = "[A-Za-z0-9_-]{43}";
    private static final String HASH = "[a-f0-9]{64}";
    private static final URI NATIVE_RETURN = URI.create("memorypostoffice://auth/kakao");

    record Start(@NotNull KakaoLoginAttempt.Client client, @NotNull @Pattern(regexp = HASH) String verifierHash) {}
    record Started(String authorizationUrl, String state, String returnUrl) {}
    record Finish(@NotNull @Pattern(regexp = STATE) String state, @NotNull @Pattern(regexp = HASH) String verifier) {}
    record NativeLogin(@NotNull @Pattern(regexp = "[A-Za-z0-9._~+/=-]{20,2048}") String accessToken) {}

    private final KakaoLoginAttempts attempts;
    private final KakaoLoginGateway kakao;
    private final AuthService auth;
    private final TokenService tokens;
    private final long appId;
    private final String clientId;
    private final String secret;
    private final URI redirect;
    private final URI webReturn;

    KakaoLoginController(KakaoLoginAttempts attempts, KakaoLoginGateway kakao, AuthService auth, TokenService tokens,
        @Value("${app.kakao.app-id:0}") long appId,
        @Value("${app.kakao.rest-api-key:}") String clientId, @Value("${app.kakao.client-secret:}") String secret,
        @Value("${app.kakao.redirect-uri:http://localhost:8080/api/v1/auth/kakao/callback}") String redirect,
        @Value("${app.kakao.web-return-url:http://localhost:8082/}") String webReturn) {
        this.attempts = attempts;
        this.kakao = kakao;
        this.auth = auth;
        this.tokens = tokens;
        this.appId = appId;
        this.clientId = clientId.trim();
        this.secret = secret.trim();
        this.redirect = httpUri(redirect);
        this.webReturn = httpUri(webReturn);
    }

    @PostMapping("/start")
    ResponseEntity<Started> start(@Valid @RequestBody Start input) {
        if (clientId.isBlank() || secret.isBlank())
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "KAKAO_NOT_CONFIGURED", "카카오 로그인 연결을 준비하고 있어요.");
        String state = tokens.generate();
        attempts.create(state, input.verifierHash(), input.client());
        var url = UriComponentsBuilder.fromUriString("https://kauth.kakao.com/oauth/authorize")
            .queryParam("client_id", clientId)
            .queryParam("redirect_uri", redirect.toString())
            .queryParam("response_type", "code")
            .queryParam("state", state);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .body(new Started(url.build().encode().toUriString(), state, returnTo(input.client()).toString()));
    }

    @GetMapping("/callback")
    ResponseEntity<String> callback(@RequestParam(defaultValue = "") String state,
        @RequestParam(defaultValue = "") String code, @RequestParam(defaultValue = "") String error,
        @RequestParam(name = "wait", defaultValue = "0") int retry) {
        if (!state.matches(STATE)) return invalidBrowserAttempt();

        try {
            var attempt = attempts.claim(state);
            if (attempt.previousStatus() == KakaoLoginAttempt.Status.PROCESSING) {
                if (retry < 0 || retry >= MAX_BROWSER_RETRIES) return invalidBrowserAttempt();
                // Retry only the browser return. The first request still owns the authorization code exchange.
                return browserPage(HttpStatus.ACCEPTED, "로그인을 확인하고 있어요",
                    "이 창을 잠시 열어두면 뇌춘시대로 돌아갑니다.",
                    """
                    <meta http-equiv="refresh" content="1;url=/api/v1/auth/kakao/callback?state=%s&amp;wait=%d">
                    """.formatted(state, retry + 1));
            }
            // Re-opening the callback must use its saved outcome. Finishing the login still requires the original verifier.
            if (attempt.previousStatus() == KakaoLoginAttempt.Status.STARTED) {
                completeCallback(state, code, error);
            }
            URI target = UriComponentsBuilder.fromUri(returnTo(attempt.client()))
                .queryParam("kakao_state", state).build(true).toUri();
            return ResponseEntity.status(HttpStatus.SEE_OTHER).location(target)
                .cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer").build();
        } catch (ApiException errorResponse) {
            if (!"KAKAO_ATTEMPT_INVALID".equals(errorResponse.code)) throw errorResponse;
            return invalidBrowserAttempt();
        }
    }

    private void completeCallback(String state, String code, String error) {
        var status = KakaoLoginAttempt.Status.FAILED;
        KakaoLoginGateway.Profile profile = null;
        if (error.equals("access_denied")) {
            status = KakaoLoginAttempt.Status.CANCELLED;
        } else if (error.isBlank() && !code.isBlank() && code.length() <= 2048) {
            try {
                profile = kakao.exchange(code, clientId, secret, redirect);
                status = KakaoLoginAttempt.Status.READY;
            } catch (ApiException ignored) {
                // Do not expose the provider's response or authorization credentials.
            }
        }
        attempts.complete(state, status, profile);
    }

    private static ResponseEntity<String> invalidBrowserAttempt() {
        return browserPage(HttpStatus.BAD_REQUEST, "카카오 로그인을 다시 시도해 주세요",
            "이 창을 닫고 뇌춘시대에서 ‘카카오톡으로 바로 시작하기’를 다시 눌러 주세요.", "");
    }

    private static ResponseEntity<String> browserPage(HttpStatus status, String title, String instructions, String head) {
        return ResponseEntity.status(status).contentType(BROWSER_HTML)
            .cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer")
            .body("""
                <!doctype html>
                <html lang="ko">
                  <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <title>%1$s</title>
                    %3$s
                    <style>
                      body { margin: 0; background: #fffdf7; color: #242e24; font: 1.25rem/1.6 system-ui, sans-serif; }
                      main { max-width: 32rem; margin: 12vh auto 0; padding: 1.5rem; }
                      h1 { font-size: 1.8rem; line-height: 1.35; }
                    </style>
                  </head>
                  <body><main><h1>%1$s</h1><p>%2$s</p></main></body>
                </html>
                """.formatted(title, instructions, head));
    }

    @PostMapping("/finish")
    ResponseEntity<AuthDtos.SessionView> finish(@Valid @RequestBody Finish input) {
        AuthDtos.SessionView session;
        try {
            session = attempts.redeem(input.state(), input.verifier());
        } catch (DataIntegrityViolationException concurrentSignup) {
            // A parallel first sign-in for the same Kakao account may have created it first.
            session = attempts.redeem(input.state(), input.verifier());
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(session);
    }

    @PostMapping("/native")
    ResponseEntity<AuthDtos.SessionView> nativeLogin(@Valid @RequestBody NativeLogin input) {
        if (appId <= 0)
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "KAKAO_NOT_CONFIGURED", "카카오 로그인 연결을 준비하고 있어요.");
        var profile = kakao.nativeProfile(input.accessToken(), appId);
        AuthDtos.SessionView session;
        try {
            session = auth.loginWithKakao(profile.id(), profile.nickname());
        } catch (DataIntegrityViolationException concurrentSignup) {
            session = auth.loginWithKakao(profile.id(), profile.nickname());
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(session);
    }

    private URI returnTo(KakaoLoginAttempt.Client client) {
        return client == KakaoLoginAttempt.Client.web ? webReturn : NATIVE_RETURN;
    }

    private static URI httpUri(String value) {
        URI uri = URI.create(value.trim());
        String host = uri.getHost();
        if (host == null || uri.getUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null
            || !("https".equals(uri.getScheme()) || ("http".equals(uri.getScheme()) && Set.of("localhost", "127.0.0.1", "[::1]").contains(host)))) {
            throw new IllegalArgumentException("Kakao login URLs must use HTTPS or local loopback HTTP, without credentials, query or fragment");
        }
        return uri;
    }
}
