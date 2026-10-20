package com.memorypostoffice.api.walk;

import com.memorypostoffice.api.common.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.*;
import java.util.function.LongSupplier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/walk-routing")
public class WalkingRoutingController {
    private final WalkingGateway gateway;
    private record Window(long minute, int count) {}
    private final Map<String, Window> windows = new HashMap<>();
    private long globalMinute;
    private int globalCount;
    private final LongSupplier minuteClock;
    @Autowired public WalkingRoutingController(WalkingGateway gateway) { this(gateway, () -> System.currentTimeMillis() / 60000); }
    WalkingRoutingController(WalkingGateway gateway, LongSupplier minuteClock) { this.gateway = gateway; this.minuteClock = minuteClock; }
    @GetMapping("/status") public Map<String, Object> status() { return Map.of("available", gateway.configured(), "provider", "tmap"); }
    @PostMapping("/pedestrian") public ResponseEntity<JsonNode> route(@RequestBody WalkingGateway.Request input, HttpServletRequest http) {
        validate(input);
        limit(http.getRemoteAddr());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(gateway.route(input));
    }
    static void validate(WalkingGateway.Request request) {
        if (request == null || !point(request.start()) || !point(request.end()) || request.waypoints() == null
            || request.waypoints().size() > 5 || !Set.of(0, 4, 10, 30).contains(request.option())) throw ApiException.badRequest("산책 위치와 경유지를 확인해 주세요.");
        var points = new ArrayList<WalkingGateway.Point>(); points.add(request.start()); points.addAll(request.waypoints()); points.add(request.end());
        double length = 0;
        for (int index = 1; index < points.size(); index++) {
            if (!point(points.get(index))) throw ApiException.badRequest("국내 산책 위치를 선택해 주세요.");
            var a = points.get(index - 1); var b = points.get(index);
            length += Math.hypot((a.latitude() - b.latitude()) * 111200,
                (a.longitude() - b.longitude()) * 111200 * Math.cos(Math.toRadians((a.latitude() + b.latitude()) / 2)));
        }
        if (length < 5 || length > 10000) throw ApiException.badRequest("가까운 산책 장소를 선택해 주세요.");
    }
    private static boolean point(WalkingGateway.Point point) {
        return point != null && Double.isFinite(point.latitude()) && Double.isFinite(point.longitude())
            && point.latitude() >= 32 && point.latitude() <= 40 && point.longitude() >= 124 && point.longitude() <= 132;
    }
    private synchronized void limit(String address) {
        long minute = minuteClock.getAsLong();
        windows.entrySet().removeIf(entry -> entry.getValue().minute() != minute);
        if (globalMinute != minute) { globalMinute = minute; globalCount = 0; }
        var old = windows.get(address);
        int count = old == null ? 0 : old.count();
        if (count >= 30 || globalCount >= 120) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "WALK_ROUTING_BUSY", "길찾기 요청이 많아요. 잠시 후 다시 시도해 주세요.");
        windows.put(address, new Window(minute, count + 1)); globalCount++;
    }
}
