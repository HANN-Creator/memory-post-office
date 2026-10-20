package com.memorypostoffice.api.walk;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class WalkingRoutingTests {
    @LocalServerPort int port;
    @Autowired ObjectMapper mapper;
    @MockitoBean WalkingGateway gateway;
    final HttpClient http = HttpClient.newHttpClient();
    WalkingGateway.Request request() { return new WalkingGateway.Request(new WalkingGateway.Point(37.88, 127.72), new WalkingGateway.Point(37.884, 127.72), List.of(), 30); }
    HttpResponse<String> call(String method, String path, Object body) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/walk-routing/" + path))
            .header("Content-Type", "application/json").method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body))).build(), HttpResponse.BodyHandlers.ofString());
    }
    @Test void guestsCanCheckAvailabilityAndFetchRoadsWithoutLeakingConfigurationOrCachingLocations() throws Exception {
        when(gateway.configured()).thenReturn(false);
        var status = call("GET", "status", null);
        assertThat(status.statusCode()).isEqualTo(200);
        assertThat(mapper.readTree(status.body()).path("available").asBoolean()).isFalse();
        assertThat(mapper.readTree(status.body()).size()).isEqualTo(2);
        when(gateway.route(any())).thenReturn(mapper.readTree("{\"type\":\"FeatureCollection\",\"features\":[]}"));
        var result = call("POST", "pedestrian", request());
        assertThat(result.statusCode()).isEqualTo(200);
        assertThat(result.headers().firstValue("Cache-Control")).contains("no-store");
        verify(gateway).route(request());
    }
    @Test void invalidCoordinatesOptionsAndExcessWaypointsNeverReachTheProvider() throws Exception {
        var valid = request();
        var invalid = List.of(
            new WalkingGateway.Request(null, valid.end(), List.of(), 0),
            new WalkingGateway.Request(new WalkingGateway.Point(0, 0), valid.end(), List.of(), 0),
            new WalkingGateway.Request(valid.start(), valid.start(), List.of(), 0),
            new WalkingGateway.Request(valid.start(), valid.end(), Collections.nCopies(6, valid.end()), 0),
            new WalkingGateway.Request(valid.start(), valid.end(), List.of(), 999),
            new WalkingGateway.Request(valid.start(), new WalkingGateway.Point(33.5, 126.5), List.of(), 0));
        for (var input : invalid) assertThat(call("POST", "pedestrian", input).statusCode()).isEqualTo(400);
        verify(gateway, never()).route(any());
    }
    @Test void providerFailuresAreExplicit() throws Exception {
        when(gateway.route(any())).thenThrow(new ApiException(org.springframework.http.HttpStatus.BAD_GATEWAY, "WALK_PROVIDER_AUTH", "연결 확인 중"));
        var error = call("POST", "pedestrian", request());
        assertThat(error.statusCode()).isEqualTo(502);
        assertThat(mapper.readTree(error.body()).path("code").asText()).isEqualTo("WALK_PROVIDER_AUTH");
    }
}
