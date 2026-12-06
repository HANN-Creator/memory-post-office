package com.memorypostoffice.api.auth;

import java.net.URI;
import java.net.http.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.flyway.schemas=memory_post_office",
    "spring.jpa.properties.hibernate.default_schema=memory_post_office",
    "app.kakao.rest-api-key=test-client",
    "app.kakao.client-secret=test-secret",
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
        assertThat(call("GET", AUTH + "/callback?state=" + state + "&code=test-code", null, null).statusCode()).isEqualTo(400);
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
        assertThat(nativeCallback.headers().firstValue("Location")).contains("memorypostoffice://auth/kakao?kakao_state=" + secondState);
        assertThat(json.readTree(finish(secondState, PROOF).body()).path("user").path("id").asString()).isEqualTo(userId);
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
        assertThat(call("GET", AUTH + "/callback?state=" + expired + "&code=test-code", null, null).statusCode()).isEqualTo(400);
        assertThat(finish(expired, PROOF).statusCode()).isEqualTo(400);
    }

    @Test void onlyTheSignedInSenderCanSaveAndNotifyAnEligibleFriend() throws Exception {
        when(kakao.exchange("sender", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(130, "보내는 분"));
        when(kakao.exchange("family", "test-client", "test-secret", REDIRECT))
            .thenReturn(new KakaoLoginGateway.Profile(131, "받는 분"));
        var sender = completeWebLogin("sender");
        var recipient = completeWebLogin("family");
        String senderToken = sender.path("accessToken").asString();
        String recipientToken = recipient.path("accessToken").asString();
        String recipientId = recipient.path("user").path("id").asString();
        String familyApi = "/api/v1/me/kakao-family";

        assertThat(call("GET", familyApi, null, null).statusCode()).isEqualTo(401);
        assertThat(call("GET", familyApi + "/friends", null, senderToken).statusCode()).isEqualTo(409);

        Instant now = Instant.now();
        var expired = new KakaoLoginGateway.Credentials("old-kakao-access", now.minusSeconds(2), "kakao-refresh", now.plusSeconds(7200));
        var refreshed = new KakaoLoginGateway.Credentials("kakao-access", now.plusSeconds(3600), "kakao-refresh", expired.refreshExpiresAt());
        when(kakao.authorizeFamily("send-consent", "test-client", "test-secret", REDIRECT, KakaoLoginAttempt.FamilyPurpose.send))
            .thenReturn(new KakaoLoginGateway.Grant(130, expired));
        when(kakao.authorizeFamily("receive-consent", "test-client", "test-secret", REDIRECT, KakaoLoginAttempt.FamilyPurpose.receive))
            .thenReturn(new KakaoLoginGateway.Grant(131, refreshed));
        String state = makeFamilyCallback("send", "send-consent", senderToken);
        assertThat(finish(state, PROOF).statusCode()).isEqualTo(400);
        assertThat(finishFamily(state, recipientToken).statusCode()).isEqualTo(400);
        var connected = finishFamily(state, senderToken);
        assertThat(connected.statusCode()).isEqualTo(200);
        assertThat(json.readTree(connected.body()).path("canSend").asBoolean()).isTrue();
        assertThat(connected.body()).doesNotContain("old-kakao-access", "kakao-refresh");
        assertThat(finishFamily(state, senderToken).statusCode()).isEqualTo(400);
        assertThat(users.findByKakaoId(130).orElseThrow().kakaoFamilyCredentials)
            .isNotBlank().doesNotContain("old-kakao-access", "kakao-refresh");

        var received = json.readTree(finishFamily(makeFamilyCallback("receive", "receive-consent", recipientToken), recipientToken).body());
        assertThat(received.path("receiving").asBoolean()).isTrue();
        assertThat(received.path("canSend").asBoolean()).isFalse();
        assertThat(users.findByKakaoId(131).orElseThrow().kakaoFamilyCredentials).isNull();
        assertThat(json.readTree(finishFamily(makeFamilyCallback("receive", "receive-consent", senderToken), senderToken).body())
            .path("code").asString()).isEqualTo("KAKAO_FAMILY_WRONG_ACCOUNT");

        when(kakao.refresh(expired, "test-client", "test-secret")).thenReturn(refreshed);
        when(kakao.friends("kakao-access")).thenReturn(List.of(
            new KakaoLoginGateway.Friend(131, "eligible-kakao-uuid", "민수"),
            new KakaoLoginGateway.Friend(132, "other-kakao-uuid", "미가입 친구")));
        var list = call("GET", familyApi + "/friends", null, senderToken);
        assertThat(list.statusCode()).isEqualTo(200);
        assertThat(json.readTree(list.body()).size()).isEqualTo(1);
        assertThat(list.body()).contains(recipientId, "민수").doesNotContain("eligible-kakao-uuid");
        assertThat(call("PUT", familyApi + "/recipient", Map.of("recipientId", UUID.randomUUID()), senderToken).statusCode()).isEqualTo(409);
        var saved = call("PUT", familyApi + "/recipient", Map.of("recipientId", recipientId), senderToken);
        assertThat(saved.statusCode()).isEqualTo(200);
        assertThat(json.readTree(saved.body()).path("recipient").path("name").asString()).isEqualTo("민수");

        var notification = Map.of("recipientId", recipientId, "activityTitle", "낱말 맞추기", "requestId", UUID.randomUUID());
        assertThat(call("POST", familyApi + "/messages", notification, recipientToken).statusCode()).isEqualTo(409);
        assertThat(call("POST", familyApi + "/messages", notification, senderToken).statusCode()).isEqualTo(204);
        assertThat(call("POST", familyApi + "/messages", notification, senderToken).statusCode()).isEqualTo(204);
        verify(kakao, times(1)).sendFamilyMessage("kakao-access", "eligible-kakao-uuid",
            "오늘 뇌춘시대에서 ‘낱말 맞추기’ 활동을 마쳤어요! 저와 함께 기뻐해 주세요.", "https://app.example.invalid/", null);
        verify(kakao, times(1)).refresh(expired, "test-client", "test-secret");

        String uploads = familyApi + "/images";
        try (var bytes = new ByteArrayOutputStream()) {
            ImageIO.write(new BufferedImage(32, 40, BufferedImage.TYPE_INT_RGB), "jpeg", bytes);
            var image = Map.of("jpeg", Base64.getEncoder().encodeToString(bytes.toByteArray()));
            assertThat(call("POST", uploads, image, null).statusCode()).isEqualTo(401);
            assertThat(call("POST", uploads, Map.of("jpeg", "not-an-image"), senderToken).statusCode()).isEqualTo(400);
            var uploaded = call("POST", uploads, image, senderToken);
            assertThat(uploaded.statusCode()).isEqualTo(200);
            String imageId = json.readTree(uploaded.body()).path("id").asString();
            String path = "/api/v1/kakao-family/images/" + imageId + ".jpg";
            var published = call("GET", path, null, null);
            assertThat(published.statusCode()).isEqualTo(200);
            assertThat(published.headers().firstValue("Content-Type")).contains("image/jpeg");
            assertThat(call("GET", "/api/v1/kakao-family/images/" + UUID.randomUUID() + ".jpg", null, null).statusCode()).isEqualTo(404);
            var wrongOwner = call("POST", uploads, image, recipientToken);
            assertThat(wrongOwner.statusCode()).isEqualTo(200);
            var wrongSend = Map.of("recipientId", recipientId, "activityTitle", "그림 기억하기", "requestId", UUID.randomUUID(),
                "imageId", json.readTree(wrongOwner.body()).path("id").asString(), "questionNumber", 32);
            assertThat(call("POST", familyApi + "/messages", wrongSend, senderToken).statusCode()).isEqualTo(410);
            var withPhoto = Map.of("recipientId", recipientId, "activityTitle", "그림 기억하기", "requestId", UUID.randomUUID(),
                "imageId", imageId, "questionNumber", 32);
            assertThat(call("POST", familyApi + "/messages", withPhoto, senderToken).statusCode()).isEqualTo(204);
            assertThat(call("POST", familyApi + "/messages", withPhoto, senderToken).statusCode()).isEqualTo(204);
            String message = "뇌춘시대에서 ‘그림 기억하기’ 활동의 32번 문제를 풀었어요!";
            var reference = new FamilyShareImages.Reference("https://api.example.invalid" + path, 32, 40);
            verify(kakao, times(1)).sendFamilyMessage("kakao-access", "eligible-kakao-uuid", message, "https://app.example.invalid/", reference);
            var template = json.valueToTree(KakaoLoginGateway.familyMessageTemplate(message, "https://app.example.invalid/", reference));
            assertThat(template.path("object_type").asString()).isEqualTo("feed");
            assertThat(template.path("content").path("description").asString()).isEqualTo(message);
            assertThat(template.path("content").path("image_url").asString()).isEqualTo(reference.url());
        }

        when(kakao.friends("kakao-access")).thenReturn(List.of());
        var newNotification = Map.of("recipientId", recipientId, "activityTitle", "그림 찾기", "requestId", UUID.randomUUID());
        assertThat(json.readTree(call("POST", familyApi + "/messages", newNotification, senderToken).body())
            .path("code").asString()).isEqualTo("KAKAO_FAMILY_RECIPIENT_UNAVAILABLE");
        assertThat(call("DELETE", familyApi + "/recipient", null, senderToken).statusCode()).isEqualTo(200);
        assertThat(json.readTree(call("GET", familyApi, null, senderToken).body()).path("recipient").isNull()).isTrue();
    }

    private String makeFamilyCallback(String purpose, String code, String token) throws Exception {
        var start = call("POST", AUTH + "/family/start",
            Map.of("client", "web", "verifierHash", tokens.hash(PROOF), "purpose", purpose), token);
        assertThat(start.statusCode()).isEqualTo(200);
        var started = json.readTree(start.body());
        assertThat(started.path("authorizationUrl").asString()).contains("scope=friends");
        if (purpose.equals("send")) assertThat(started.path("authorizationUrl").asString()).contains("talk_message");
        else assertThat(started.path("authorizationUrl").asString()).doesNotContain("talk_message");
        String state = started.path("state").asString();
        var callback = call("GET", AUTH + "/callback?state=" + state + "&code=" + code, null, null);
        assertThat(callback.statusCode()).isEqualTo(303);
        assertThat(callback.headers().firstValue("Location")).contains("https://app.example.invalid/?kakao_family_state=" + state);
        return state;
    }

    private HttpResponse<String> finishFamily(String state, String token) throws Exception {
        return call("POST", AUTH + "/family/finish", Map.of("state", state, "verifier", PROOF), token);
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
