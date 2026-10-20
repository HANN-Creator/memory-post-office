package com.memorypostoffice.api.walk;

import java.util.List;
import tools.jackson.databind.JsonNode;

public interface WalkingGateway {
    record Point(double latitude, double longitude) {}
    record Request(Point start, Point end, List<Point> waypoints, int option) {}
    boolean configured();
    JsonNode route(Request request);
}
