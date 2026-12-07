package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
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
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    KakaoLoginGateway(ObjectMapper json) {
        this.json = json;
    }

    Profile exchange(String code, String clientId, String secret, URI redirect) {
        String token = authorizationToken(code, clientId, secret, redirect).path("access_token").asString("");
        if (token.isBlank()) throw unavailable();
        return readProfile(request(get("https://kapi.kakao.com/v2/user/me", token)));
    }

    Profile nativeProfile(String accessToken, long expectedAppId) {
        var tokenInfo = request(get("https://kapi.kakao.com/v1/user/access_token_info", accessToken), true);
        long userId = verifyNativeToken(tokenInfo, expectedAppId);
        var profile = readProfile(request(get("https://kapi.kakao.com/v2/user/me", accessToken), true));
        if (profile.id() != userId) throw invalidNativeToken();
        return profile;
    }

    static long verifyNativeToken(JsonNode tokenInfo, long expectedAppId) {
        long userId = tokenInfo.path("id").asLong(0);
        if (expectedAppId <= 0 || tokenInfo.path("app_id").asLong(0) != expectedAppId
            || userId <= 0 || tokenInfo.path("expires_in").asLong(0) <= 0) throw invalidNativeToken();
        return userId;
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
        return request(post("https://kauth.kakao.com/oauth/token",
            "grant_type=authorization_code&client_id=" + encode(clientId) + "&client_secret=" + encode(secret)
                + "&redirect_uri=" + encode(redirect.toString()) + "&code=" + encode(code)));
    }

    private JsonNode request(HttpRequest request) { return request(request, false); }

    private JsonNode request(HttpRequest request, boolean nativeToken) {
        try {
            var response = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            var body = json.readTree(response.body());
            if (response.statusCode() == 200) return body;
            int code = body.path("code").asInt(0);
            log.warn("Kakao {} returned HTTP {} with code {}", request.uri().getPath(), response.statusCode(), code);
            if (nativeToken && (response.statusCode() == 401 || code == -401)) throw invalidNativeToken();
            throw unavailable();
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            throw unavailable();
        } catch (java.io.IOException | tools.jackson.core.JacksonException error) {
            log.warn("Kakao {} request failed ({})", request.uri().getPath(), error.getClass().getSimpleName());
            throw unavailable();
        }
    }

    private static HttpRequest get(String url, String token) {
        return HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(7))
            .header("Authorization", "Bearer " + token).GET().build();
    }

    private static HttpRequest post(String url, String body) {
        return HttpRequest.newBuilder(URI.create(url)).timeout(Duration.ofSeconds(7))
            .header("Content-Type", "application/x-www-form-urlencoded;charset=UTF-8")
            .POST(HttpRequest.BodyPublishers.ofString(body)).build();
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static ApiException unavailable() {
        return new ApiException(HttpStatus.BAD_GATEWAY, "KAKAO_PROVIDER_ERROR", "카카오 인증 정보를 확인하지 못했어요.");
    }

    private static ApiException invalidNativeToken() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "KAKAO_TOKEN_INVALID", "카카오 인증이 만료되었거나 이 앱의 로그인이 아니에요. 다시 시도해 주세요.");
    }
}
