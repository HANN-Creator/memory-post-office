package com.memorypostoffice.api.walk;

import com.memorypostoffice.api.common.ApiException;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class TmapWalkingGatewayTests {
    @Test void publicRoutingRateLimitUsesIndependentWindowsAndResetsWithoutClockDependentFlakiness() {
        var gateway = mock(WalkingGateway.class);
        var minute = new java.util.concurrent.atomic.AtomicLong(1);
        var controller = new WalkingRoutingController(gateway, minute::get);
        var http = mock(jakarta.servlet.http.HttpServletRequest.class);
        when(http.getRemoteAddr()).thenReturn("127.0.0.1");
        var request = new WalkingGateway.Request(new WalkingGateway.Point(37.88, 127.72), new WalkingGateway.Point(37.884, 127.72), List.of(), 0);
        for (int index = 0; index < 30; index++) controller.route(request, http);
        assertThatThrownBy(() -> controller.route(request, http)).isInstanceOfSatisfying(ApiException.class,
            error -> assertThat(error.status.value()).isEqualTo(429));
        verify(gateway, times(30)).route(request);
        minute.incrementAndGet(); controller.route(request, http);
        verify(gateway, times(31)).route(request);
    }
    @Test void payloadUsesDocumentedAxesWaypointSeparatorAndStairOptionWithoutKeysOrPlaceNames() {
        var input = new WalkingGateway.Request(new WalkingGateway.Point(37.88, 127.72), new WalkingGateway.Point(37.89, 127.73),
            List.of(new WalkingGateway.Point(37.881, 127.721), new WalkingGateway.Point(37.882, 127.722)), 30);
        var body = TmapWalkingGateway.payload(input);
        assertThat(body.get("startX")).isEqualTo("127.72");
        assertThat(body.get("startY")).isEqualTo("37.88");
        assertThat(body.get("passList")).isEqualTo("127.721,37.881_127.722,37.882");
        assertThat(body.get("searchOption")).isEqualTo("30");
        assertThat(body.get("resCoordType")).isEqualTo("WGS84GEO");
        assertThat(body).doesNotContainKey("appKey");
    }
    @Test void noKeyOrDisabledFlagPreventsOutboundRequests() {
        for (var gateway : List.of(new TmapWalkingGateway(new ObjectMapper(), "", true), new TmapWalkingGateway(new ObjectMapper(), "unused-test-key", false))) {
            assertThat(gateway.configured()).isFalse();
            assertThatThrownBy(() -> gateway.route(null)).isInstanceOfSatisfying(ApiException.class,
                error -> assertThat(error.code).isEqualTo("WALK_ROUTING_NOT_CONFIGURED"));
        }
    }
}
