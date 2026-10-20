package com.memorypostoffice.api.walk;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.Semaphore;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.*;

@Component
public class TmapWalkingGateway implements WalkingGateway {
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final Semaphore active = new Semaphore(4);
    private final ObjectMapper mapper;
    private final String key;
    private final boolean enabled;
    public TmapWalkingGateway(ObjectMapper mapper, @Value("${app.walk-routing.key:}") String key,
        @Value("${app.walk-routing.enabled:false}") boolean enabled) {
        this.mapper = mapper; this.key = key.trim(); this.enabled = enabled;
    }
    @Override public boolean configured() { return enabled && !key.isEmpty(); }
    static Map<String, String> payload(Request request) {
        var values = new LinkedHashMap<String, String>();
        values.put("startX", Double.toString(request.start().longitude()));
        values.put("startY", Double.toString(request.start().latitude()));
        values.put("endX", Double.toString(request.end().longitude()));
        values.put("endY", Double.toString(request.end().latitude()));
        values.put("startName", "출발"); values.put("endName", "도착");
        values.put("reqCoordType", "WGS84GEO"); values.put("resCoordType", "WGS84GEO");
        values.put("sort", "index"); values.put("searchOption", Integer.toString(request.option()));
        if (!request.waypoints().isEmpty()) values.put("passList", request.waypoints().stream()
            .map(p -> p.longitude() + "," + p.latitude()).collect(Collectors.joining("_")));
        return values;
    }
    @Override public JsonNode route(Request input) {
        if (!configured()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "WALK_ROUTING_NOT_CONFIGURED", "실제 도보 길찾기를 준비하고 있어요.");
        if (!active.tryAcquire()) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "WALK_ROUTING_BUSY", "길찾기 요청이 많아요. 잠시 후 다시 시도해 주세요.");
        try {
            String body = payload(input).entrySet().stream().map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue())).collect(Collectors.joining("&"));
            var request = HttpRequest.newBuilder(URI.create("https://apis.openapi.sk.com/tmap/routes/pedestrian?version=1"))
                .timeout(Duration.ofSeconds(8)).header("appKey", key).header("Accept", "application/json")
                .header("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 401 || response.statusCode() == 403)
                throw new ApiException(HttpStatus.BAD_GATEWAY, "WALK_PROVIDER_AUTH", "도보 길찾기 연결을 확인하고 있어요. 잠시 후 다시 시도해 주세요.");
            if (response.statusCode() == 429)
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "WALK_ROUTING_BUSY", "길찾기 요청이 많아요. 잠시 후 다시 시도해 주세요.");
            if (response.statusCode() == 400)
                throw new ApiException(HttpStatus.UNPROCESSABLE_CONTENT, "WALK_ROUTE_NOT_FOUND", "이 지점을 잇는 보행 경로를 찾지 못했어요.");
            if (response.statusCode() != 200 || response.body().length() > 1_000_000) throw unavailable();
            var result = mapper.readTree(response.body());
            if (!result.path("type").asText().equals("FeatureCollection") || !result.path("features").isArray()
                || result.path("features").size() > 20000) throw unavailable();
            return result;
        } catch (InterruptedException error) { Thread.currentThread().interrupt(); throw unavailable(); }
        catch (java.io.IOException | tools.jackson.core.JacksonException error) { throw unavailable(); }
        finally { active.release(); }
    }
    private static String encode(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
    private static ApiException unavailable() { return new ApiException(HttpStatus.BAD_GATEWAY, "WALK_PROVIDER_UNAVAILABLE", "도보 경로를 받지 못했어요. 잠시 후 다시 시도해 주세요."); }
}
