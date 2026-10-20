package com.memorypostoffice.routing;

import com.memorypostoffice.api.walk.WalkingGateway;
import java.net.URI;
import java.net.http.*;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.ApplicationContext;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(classes = RoutingApplication.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RoutingApplicationTests {
    @LocalServerPort int port;
    @Autowired ApplicationContext context;
    @Autowired ObjectMapper mapper;
    @MockitoBean WalkingGateway gateway;
    final HttpClient http = HttpClient.newHttpClient();
    HttpResponse<String> call(String method, String path, String body) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
            .header("Content-Type", "application/json")
            .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
    }
    @Test void routingStartsWithoutDatabaseAndDoesNotExposeAccountOrPaymentApis() throws Exception {
        assertThat(context.getBeansOfType(DataSource.class)).isEmpty();
        assertThat(call("GET", "/actuator/health", null).statusCode()).isEqualTo(200);
        for (var path : new String[]{"/api/v1/auth/signup", "/api/v1/auth/login", "/api/v1/orders", "/actuator/env"})
            assertThat(call("POST", path, "{}").statusCode()).isEqualTo(403);
    }
    @Test void anonymousRoutingRetainsValidationNoStoreAndProviderErrors() throws Exception {
        when(gateway.configured()).thenReturn(true);
        assertThat(mapper.readTree(call("GET", "/api/v1/walk-routing/status", null).body()).path("available").asBoolean()).isTrue();
        assertThat(call("POST", "/api/v1/walk-routing/pedestrian", "{}").statusCode()).isEqualTo(400);
        verify(gateway, never()).route(any());
        when(gateway.route(any())).thenReturn(mapper.readTree("{\"type\":\"FeatureCollection\",\"features\":[]}"));
        var response = call("POST", "/api/v1/walk-routing/pedestrian", "{\"start\":{\"latitude\":37.8813,\"longitude\":127.7298},\"end\":{\"latitude\":37.885,\"longitude\":127.735},\"waypoints\":[],\"option\":0}");
        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.headers().firstValue("Cache-Control")).contains("no-store");
        assertThat(call("GET", "/api/v1/walk-routing/pedestrian", null).statusCode()).isEqualTo(403);
    }
}
