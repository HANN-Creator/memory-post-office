package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Component
class KakaoLoginGateway {
    private static final Logger log = LoggerFactory.getLogger(KakaoLoginGateway.class);
    record Profile(long id, String nickname) {}
    record Credentials(String accessToken, Instant accessExpiresAt, String refreshToken, Instant refreshExpiresAt) {}
    record Grant(long kakaoId, Credentials credentials) {}
    record Friend(long id, String uuid, String name) {}

    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    KakaoLoginGateway(ObjectMapper json) {
        this.json = json;
    }

    Profile exchange(String code, String clientId, String secret, URI redirect) {
        String token = authorizationToken(code, clientId, secret, redirect).path("access_token").asString("");
        if (token.isBlank()) throw unavailable();
        return readProfile(request(get("https://kapi.kakao.com/v2/user/me", token), false, false));
    }

    Grant authorizeFamily(String code, String clientId, String secret, URI redirect, KakaoLoginAttempt.FamilyPurpose purpose) {
        var credentials = readCredentials(authorizationToken(code, clientId, secret, redirect), null);
        var scopes = request(get("https://kapi.kakao.com/v2/user/scopes", credentials.accessToken()), false, false);
        Set<String> agreed = new HashSet<>();
        for (var scope : scopes.path("scopes")) {
            if (scope.path("agreed").asBoolean(false)) agreed.add(scope.path("id").asString(""));
        }
        if (!agreed.containsAll(List.of(purpose.scope.split(",")))) throw consentRequired();
        long id = scopes.path("id").asLong(0);
        if (id <= 0) throw unavailable();
        return new Grant(id, credentials);
    }

    Credentials refresh(Credentials current, String clientId, String secret) {
        var response = request(post("https://kauth.kakao.com/oauth/token", null,
            "grant_type=refresh_token&client_id=" + encode(clientId) + "&client_secret=" + encode(secret)
                + "&refresh_token=" + encode(current.refreshToken())), true, false);
        return readCredentials(response, current);
    }

    List<Friend> friends(String token) {
        var friends = new ArrayList<Friend>();
        int offset = 0;
        while (true) {
            var page = request(get("https://kapi.kakao.com/v1/api/talk/friends?limit=100&offset=" + offset, token), false, false);
            var elements = page.path("elements");
            for (var item : elements) {
                long id = item.path("id").asLong(0);
                String uuid = item.path("uuid").asString("");
                String name = item.path("profile_nickname").asString("").strip();
                if (id > 0 && !uuid.isBlank()) friends.add(new Friend(id, uuid, name));
            }
            if (page.path("after_url").asString("").isBlank()) return friends;
            if (elements.isEmpty()) throw unavailable();
            offset += elements.size();
        }
    }

    static Map<String, ?> familyMessageTemplate(String message, String url, FamilyShareImages.Reference image) {
        var link = Map.of("web_url", url, "mobile_web_url", url);
        if (image == null) return Map.of("object_type", "text", "text", message, "button_title", "뇌춘시대 열기", "link", link);
        return Map.of("object_type", "feed", "content", Map.of(
            "title", "뇌춘시대 활동 기록", "description", message, "image_url", image.url(),
            "image_width", image.width(), "image_height", image.height(), "link", link),
            "buttons", List.of(Map.of("title", "뇌춘시대 열기", "link", link)));
    }

    void sendFamilyMessage(String token, String receiver, String message, String url, FamilyShareImages.Reference image) {
        var template = familyMessageTemplate(message, url, image);
        var response = request(post("https://kapi.kakao.com/v1/api/talk/friends/message/default/send", token,
            "receiver_uuids=" + encode(json.writeValueAsString(List.of(receiver)))
                + "&template_object=" + encode(json.writeValueAsString(template))), false, true);
        var sent = response.path("successful_receiver_uuids");
        if (!sent.isArray()) throw sendUnknown();
        for (var uuid : sent) {
            if (receiver.equals(uuid.asString(""))) return;
        }
        throw sendRejected();
    }

    static Profile readProfile(JsonNode profile) {
        long id = profile.path("id").asLong(0);
        if (id <= 0) throw unavailable();
        var account = profile.path("kakao_account");
        String nickname = account.path("profile").path("nickname").asString("").strip();
        if (nickname.isEmpty() && !account.path("profile_nickname_needs_agreement").asBoolean(false)
            && !account.path("profile_needs_agreement").asBoolean(false)) {
            nickname = profile.path("properties").path("nickname").asString("").strip();
        }
        if (nickname.length() > 60) nickname = nickname.substring(0, Character.isHighSurrogate(nickname.charAt(59)) ? 59 : 60);
        return new Profile(id, nickname.isEmpty() ? null : nickname);
    }

    private JsonNode authorizationToken(String code, String clientId, String secret, URI redirect) {
        return request(post("https://kauth.kakao.com/oauth/token", null,
            "grant_type=authorization_code&client_id=" + encode(clientId) + "&client_secret=" + encode(secret)
                + "&redirect_uri=" + encode(redirect.toString()) + "&code=" + encode(code)), false, false);
    }

    private static Credentials readCredentials(JsonNode response, Credentials existing) {
        Instant now = Instant.now();
        String access = response.path("access_token").asString("");
        long expires = response.path("expires_in").asLong(0);
        if (access.isBlank() || expires <= 0) throw unavailable();
        String refresh = response.path("refresh_token").asString("");
        if (refresh.isBlank() && existing != null) {
            return new Credentials(access, now.plusSeconds(expires), existing.refreshToken(), existing.refreshExpiresAt());
        }
        long refreshExpires = response.path("refresh_token_expires_in").asLong(0);
        if (refresh.isBlank() || refreshExpires <= 0) throw unavailable();
        return new Credentials(access, now.plusSeconds(expires), refresh, now.plusSeconds(refreshExpires));
    }

    private JsonNode request(HttpRequest request, boolean refreshing, boolean sending) {
        try {
            var response = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (sending && response.statusCode() >= 500) {
                log.warn("Kakao {} returned HTTP {}", request.uri().getPath(), response.statusCode());
                throw sendUnknown();
            }
            var body = json.readTree(response.body());
            if (response.statusCode() == 200) return body;
            int code = body.path("code").asInt(0);
            log.warn("Kakao {} returned HTTP {} with code {}", request.uri().getPath(), response.statusCode(), code);
            throw providerError(code, refreshing && "invalid_grant".equals(body.path("error").asString("")), sending);
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            throw sending ? sendUnknown() : unavailable();
        } catch (java.io.IOException | tools.jackson.core.JacksonException error) {
            log.warn("Kakao {} request failed ({})", request.uri().getPath(), error.getClass().getSimpleName());
            throw sending ? sendUnknown() : unavailable();
        }
    }

    static ApiException providerError(int code, boolean invalidRefreshToken, boolean sending) {
        if (invalidRefreshToken || code == -401 || code == -402) return consentRequired();
        return switch (code) {
            case -3 -> new ApiException(HttpStatus.FORBIDDEN, "KAKAO_SOCIAL_SETUP",
                "카카오디벨로퍼스에서 뇌춘시대 앱의 친구 목록·메시지 API 사용 설정을 확인해 주세요.");
            case -5, -403 -> new ApiException(HttpStatus.FORBIDDEN, "KAKAO_SOCIAL_PERMISSION",
                "이 계정은 카카오 친구 목록·메시지 사용 권한이 없어요. 테스트 중이라면 뇌춘시대 앱의 멤버로 등록된 카카오 계정인지 확인해 주세요.");
            case -501 -> new ApiException(HttpStatus.CONFLICT, "KAKAO_TALK_REQUIRED",
                "카카오톡을 사용하는 카카오 계정으로 다시 연결해 주세요.");
            default -> sending ? sendRejected() : unavailable();
        };
    }

    private static HttpRequest get(String url, String token) {
        return HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(7))
            .header("Authorization", "Bearer " + token).GET().build();
    }

    private static HttpRequest post(String url, String token, String body) {
        var request = HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(7))
            .header("Content-Type", "application/x-www-form-urlencoded;charset=UTF-8");
        if (token != null) request.header("Authorization", "Bearer " + token);
        return request.POST(HttpRequest.BodyPublishers.ofString(body)).build();
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static ApiException unavailable() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_PROVIDER_ERROR", "카카오 인증 정보를 확인하지 못했어요.");
    }

    static ApiException consentRequired() {
        return new ApiException(HttpStatus.CONFLICT, "KAKAO_FAMILY_CONSENT_REQUIRED", "가족 알림에 필요한 카카오 동의를 다시 확인해 주세요.");
    }

    private static ApiException sendRejected() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_FAMILY_SEND_REJECTED", "카카오톡에서 메시지를 보내지 못했어요. 받을 가족과 설정을 확인해 주세요.");
    }

    static ApiException sendUnknown() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_FAMILY_SEND_UNKNOWN", "보냈는지 확인하지 못했어요. 다시 보내기 전에 카카오톡 대화창을 확인해 주세요.");
    }
}
