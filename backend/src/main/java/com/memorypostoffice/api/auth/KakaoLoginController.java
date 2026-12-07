package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.net.URI;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/api/v1/auth/kakao")
class KakaoLoginController {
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
    ResponseEntity<Void> callback(@RequestParam(defaultValue = "") String state,
        @RequestParam(defaultValue = "") String code, @RequestParam(defaultValue = "") String error) {
        if (!state.matches(STATE)) throw ApiException.badRequest("로그인 요청이 올바르지 않아요. 앱에서 다시 시도해 주세요.");
        var client = attempts.claim(state);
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
        URI target = UriComponentsBuilder.fromUri(returnTo(client)).queryParam("kakao_state", state).build(true).toUri();
        return ResponseEntity.status(HttpStatus.SEE_OTHER).location(target)
            .cacheControl(CacheControl.noStore()).header("Referrer-Policy", "no-referrer").build();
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
