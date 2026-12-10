package com.memorypostoffice.api.auth;

import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.memorypostoffice.api.common.ApiException;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.flyway.schemas=memory_post_office",
    "spring.jpa.properties.hibernate.default_schema=memory_post_office",
    "app.kakao.rest-api-key=test-client",
    "app.kakao.client-secret=test-secret",
    "app.kakao.app-id=1540640",
    "app.kakao.redirect-uri=https://api.example.invalid/api/v1/auth/kakao/callback",
    "app.kakao.web-return-url=https://app.example.invalid/"
})
class KakaoLoginTests {
    private static final String AUTH = "/api/v1/auth/kakao";
    private static final URI REDIRECT = URI.create("https://api.example.invalid/api/v1/auth/kakao/callback");
    private static final String PROOF = "ab".repeat(32);
    private final HttpClient http = HttpClient.newHttpClient();
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    @Autowired TokenService tokens;
    @Autowired KakaoLoginAttemptRepository attempts;
    @Autowired UserRepository users;
    @MockitoBean KakaoLoginGateway kakao;

    @Test void verifiedCallbackCanOnlyBeRedeemedOnceFromTheStartingClient() throws Exception {
        when(kakao.exchange("test-code", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(125, "카카오 테스트"));
        var start = start("web");
        String state = start.path("state").asString();
        assertThat(start.path("authorizationUrl").asString())
            .startsWith("https://kauth.kakao.com/oauth/authorize?").contains("state=" + state).doesNotContain("test-secret");
        assertThat(attempts.findById(state)).isEmpty();
        assertThat(attempts.findById(tokens.hash(state))).isPresent();
        assertThat(finish(state, PROOF).statusCode()).isEqualTo(400);

        var callback = call("GET", AUTH + "/callback?state=" + state + "&code=test-code", null, null);
        assertThat(callback.statusCode()).isEqualTo(303);
        assertThat(callback.headers().firstValue("Location")).contains("https://app.example.invalid/?kakao_state=" + state);
        assertThat(callback.headers().firstValue("Cache-Control")).contains("no-store");
        var repeatedCallback = call("GET", AUTH + "/callback?state=" + state + "&code=test-code", null, null);
        assertThat(repeatedCallback.statusCode()).isEqualTo(303);
        assertThat(repeatedCallback.headers().firstValue("Location")).isEqualTo(callback.headers().firstValue("Location"));
        verify(kakao, times(1)).exchange("test-code", "test-client", "test-secret", REDIRECT);
        assertThat(finish(state, "cd".repeat(32)).statusCode()).isEqualTo(400);
        assertThat(users.findByKakaoId(125)).isEmpty();

        var redeemed = finish(state, PROOF);
        assertThat(redeemed.statusCode()).isEqualTo(200);
        var session = json.readTree(redeemed.body());
        String userId = session.path("user").path("id").asString();
        var me = call("GET", "/api/v1/me", null, session.path("accessToken").asString());
        assertThat(me.statusCode()).isEqualTo(200);
        assertThat(json.readTree(me.body()).path("name").asString()).isEqualTo("카카오 테스트");
        assertThat(json.readTree(me.body()).path("email").isNull()).isTrue();
        assertThat(finish(state, PROOF).statusCode()).isEqualTo(400);

        String secondState = start("app").path("state").asString();
        var nativeCallback = call("GET", AUTH + "/callback?state=" + secondState + "&code=test-code", null, null);
        assertThat(nativeCallback.statusCode()).isEqualTo(303);
        assertThat(nativeCallback.headers().firstValue("Location")).contains("memorypostoffice://auth/kakao?kakao_state=" + secondState);
        var reopened = call("GET", AUTH + "/callback?state=" + secondState + "&error=access_denied", null, null);
        assertThat(reopened.statusCode()).isEqualTo(303);
        assertThat(reopened.headers().firstValue("Location")).isEqualTo(nativeCallback.headers().firstValue("Location"));
        assertThat(json.readTree(finish(secondState, PROOF).body()).path("user").path("id").asString()).isEqualTo(userId);
        assertThat(finish(secondState, PROOF).statusCode()).isEqualTo(400);
    }

    @Test void reLoginReplacesPlaceholderWithNicknameOnSameAccountAndRespectsEdits() throws Exception {
        var account = users.saveAndFlush(new UserAccount(126, "카카오 사용자"));
        when(kakao.exchange("no-nickname", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(126, null));
        when(kakao.exchange("with-nickname", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(126, "초록친구"));
        assertThat(completeWebLogin("no-nickname").path("user").path("name").asString()).isEqualTo("카카오 사용자");

        var session = completeWebLogin("with-nickname");
        assertThat(session.path("user").path("id").asString()).isEqualTo(account.id.toString());
        assertThat(session.path("user").path("name").asString()).isEqualTo("초록친구");
        String token = session.path("accessToken").asString();
        assertThat(json.readTree(call("GET", "/api/v1/me", null, token).body()).path("name").asString()).isEqualTo("초록친구");

        assertThat(call("PUT", "/api/v1/me", Map.of("name", "내가 고른 이름"), token).statusCode()).isEqualTo(200);
        assertThat(completeWebLogin("with-nickname").path("user").path("name").asString()).isEqualTo("내가 고른 이름");
    }

    @Test void readsNicknameFromBothKakaoProfileFormats() throws Exception {
        var current = KakaoLoginGateway.readProfile(json.readTree("""
            {"id":125,"kakao_account":{"profile":{"nickname":" 초록친구 "}},"properties":{"nickname":"예전 값"}}
            """));
        var legacy = KakaoLoginGateway.readProfile(json.readTree("""
            {"id":125,"properties":{"nickname":"동네친구"}}
            """));
        var missing = KakaoLoginGateway.readProfile(json.readTree("""
            {"id":125,"kakao_account":{"profile_nickname_needs_agreement":true},"properties":{"nickname":"예전 값"}}
            """));
        assertThat(current.nickname()).isEqualTo("초록친구");
        assertThat(legacy.nickname()).isEqualTo("동네친구");
        assertThat(missing.nickname()).isNull();
    }

    @Test void nativeSdkTokenSignsIntoTheSameKakaoAccount() throws Exception {
        when(kakao.exchange("same-account", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(250, "초록친구"));
        when(kakao.nativeProfile("native-access-token-123456789", 1540640))
            .thenReturn(new KakaoLoginGateway.Profile(250, "초록친구"));

        String browserUserId = completeWebLogin("same-account").path("user").path("id").asString();
        var response = call("POST", AUTH + "/native", Map.of("accessToken", "native-access-token-123456789"), null);
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("Cache-Control")).contains("no-store");
        var session = json.readTree(response.body());
        assertThat(session.path("user").path("id").asString()).isEqualTo(browserUserId);
        assertThat(call("GET", "/api/v1/me", null, session.path("accessToken").asString()).statusCode()).isEqualTo(200);
    }

    @Test void malformedOrUnverifiedNativeTokensCannotCreateAccounts() throws Exception {
        int before = Math.toIntExact(users.count());
        assertThat(call("POST", AUTH + "/native", Map.of("accessToken", "invalid"), null).statusCode()).isEqualTo(400);
        when(kakao.nativeProfile("unverified-token-123456789", 1540640))
            .thenThrow(new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "KAKAO_TOKEN_INVALID", "Invalid Kakao token"));
        var response = call("POST", AUTH + "/native", Map.of("accessToken", "unverified-token-123456789"), null);
        assertThat(response.statusCode()).isEqualTo(401);
        assertThat(json.readTree(response.body()).path("code").asString()).isEqualTo("KAKAO_TOKEN_INVALID");
        assertThat(users.count()).isEqualTo(before);
    }

    @Test void nativeTokenMustBelongToThisAppAndBeUnexpired() throws Exception {
        var valid = json.readTree("""
            {"app_id":1540640,"id":250,"expires_in":300}
            """);
        assertThat(KakaoLoginGateway.verifyNativeToken(valid, 1540640)).isEqualTo(250);
        for (String invalid : new String[] {
            """
            {"app_id":9999999,"id":250,"expires_in":300}
            """,
            """
            {"app_id":1540640,"id":250,"expires_in":0}
            """,
            """
            {"app_id":1540640,"id":0,"expires_in":300}
            """
        }) {
            assertThatThrownBy(() -> KakaoLoginGateway.verifyNativeToken(json.readTree(invalid), 1540640))
                .isInstanceOf(ApiException.class).extracting("code").isEqualTo("KAKAO_TOKEN_INVALID");
        }
    }

    @Test void cancelledAndExpiredAttemptsCannotCreateSessions() throws Exception {
        String cancelled = start("web").path("state").asString();
        assertThat(call("GET", AUTH + "/callback?state=" + cancelled + "&error=access_denied", null, null).statusCode()).isEqualTo(303);
        var result = finish(cancelled, PROOF);
        assertThat(json.readTree(result.body()).path("code").asString()).isEqualTo("KAKAO_CANCELLED");
        assertThat(attempts.findById(tokens.hash(cancelled))).isEmpty();

        String expired = start("web").path("state").asString();
        var attempt = attempts.findById(tokens.hash(expired)).orElseThrow();
        attempt.expiresAt = Instant.now().minusSeconds(1);
        attempts.saveAndFlush(attempt);
        var expiredPage = call("GET", AUTH + "/callback?state=" + expired + "&code=test-code", null, null);
        assertThat(expiredPage.statusCode()).isEqualTo(400);
        assertThat(expiredPage.headers().firstValue("Content-Type")).contains("text/html;charset=UTF-8");
        assertThat(expiredPage.headers().firstValue("Location")).isEmpty();
        assertThat(expiredPage.body()).contains("카카오 로그인을 다시 시도해 주세요", "이 창을 닫고")
            .doesNotContain(expired, "test-code");
        assertThat(finish(expired, PROOF).statusCode()).isEqualTo(400);
    }

    @Test void callbackStillInProgressWaitsInBrowserAndReturnsToTheOriginalApp() throws Exception {
        String state = start("app").path("state").asString();
        var inFlight = attempts.findById(tokens.hash(state)).orElseThrow();
        inFlight.status = KakaoLoginAttempt.Status.PROCESSING;
        attempts.saveAndFlush(inFlight);

        var callback = call("GET", AUTH + "/callback?state=" + state + "&code=first-code", null, null);
        assertThat(callback.statusCode()).isEqualTo(202);
        assertThat(callback.headers().firstValue("Content-Type")).contains("text/html;charset=UTF-8");
        assertThat(callback.body()).contains("/callback?state=" + state + "&amp;wait=1").doesNotContain("first-code");
        var timedOut = call("GET", AUTH + "/callback?state=" + state + "&wait=20", null, null);
        assertThat(timedOut.statusCode()).isEqualTo(400);
        assertThat(timedOut.body()).contains("카카오 로그인을 다시 시도해 주세요");
        assertThat(attempts.findById(tokens.hash(state)).orElseThrow().status)
            .isEqualTo(KakaoLoginAttempt.Status.PROCESSING);

        inFlight.status = KakaoLoginAttempt.Status.CANCELLED;
        attempts.saveAndFlush(inFlight);
        var ready = call("GET", AUTH + "/callback?state=" + state, null, null);
        assertThat(ready.statusCode()).isEqualTo(303);
        assertThat(ready.headers().firstValue("Location")).contains("memorypostoffice://auth/kakao?kakao_state=" + state);
        assertThat(json.readTree(finish(state, PROOF).body()).path("code").asString()).isEqualTo("KAKAO_CANCELLED");
    }

    @Test void fixedRecipientApisAreRetiredWithoutBreakingOlderSharePreviews() throws Exception {
        when(kakao.exchange("ordinary-user", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(130, "공유 테스트"));
        var signedIn = completeWebLogin("ordinary-user");
        String token = signedIn.path("accessToken").asString();
        String settingsPath = "/api/v1/me/kakao-family";

        assertThat(call("GET", settingsPath, null, null).statusCode()).isEqualTo(401);
        var response = call("GET", settingsPath, null, token);
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("Cache-Control")).contains("no-store");
        var settings = json.readTree(response.body());
        assertThat(settings.path("available").asBoolean(true)).isFalse();
        assertThat(settings.path("receiving").asBoolean(true)).isFalse();
        assertThat(settings.path("canSend").asBoolean(true)).isFalse();
        assertThat(settings.path("recipient").isMissingNode()).isTrue();

        assertThat(call("GET", settingsPath + "/friends", null, token).statusCode()).isEqualTo(404);
        assertThat(call("PUT", settingsPath + "/recipient", Map.of(), token).statusCode()).isEqualTo(404);
        assertThat(call("POST", settingsPath + "/messages", Map.of(), token).statusCode()).isEqualTo(404);
        assertThat(call("POST", settingsPath + "/images", Map.of(), token).statusCode()).isEqualTo(404);
        assertThat(call("POST", AUTH + "/family/start", Map.of(), token).statusCode()).isEqualTo(404);
        assertThat(call("POST", AUTH + "/family/finish", Map.of(), token).statusCode()).isEqualTo(404);
    }

    @Test void abandonedFamilyAuthorizationCannotBecomeAnOrdinarySignIn() throws Exception {
        var account = users.saveAndFlush(new UserAccount(131, "기존 사용자"));
        String state = start("web").path("state").asString();
        var pending = attempts.findById(tokens.hash(state)).orElseThrow();
        pending.familyOwnerId = account.id;
        attempts.saveAndFlush(pending);

        assertThat(call("GET", AUTH + "/callback?state=" + state + "&code=old-code", null, null).statusCode()).isEqualTo(400);
        assertThat(finish(state, PROOF).statusCode()).isEqualTo(400);
    }

    private JsonNode completeWebLogin(String code) throws Exception {
        String state = start("web").path("state").asString();
        assertThat(call("GET", AUTH + "/callback?state=" + state + "&code=" + code, null, null).statusCode()).isEqualTo(303);
        var response = finish(state, PROOF);
        assertThat(response.statusCode()).isEqualTo(200);
        return json.readTree(response.body());
    }

    private JsonNode start(String client) throws Exception {
        var response = call("POST", AUTH + "/start", Map.of("client", client, "verifierHash", tokens.hash(PROOF)), null);
        assertThat(response.statusCode()).isEqualTo(200);
        return json.readTree(response.body());
    }

    private HttpResponse<String> finish(String state, String verifier) throws Exception {
        return call("POST", AUTH + "/finish", Map.of("state", state, "verifier", verifier), null);
    }

    private HttpResponse<String> call(String method, String path, Object payload, String token) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
        if (token != null) request.header("Authorization", "Bearer " + token);
        var body = payload == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(payload));
        return http.send(request.header("Content-Type", "application/json").method(method, body).build(), HttpResponse.BodyHandlers.ofString());
    }
}
