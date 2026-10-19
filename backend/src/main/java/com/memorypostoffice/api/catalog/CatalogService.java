package com.memorypostoffice.api.catalog;

import com.memorypostoffice.api.common.ApiException;
import java.io.IOException;
import java.util.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class CatalogService {
    public record Activity(String id, String title, String domain, String description, String background, String border) {}
    public record Course(String id, String title, int minutes, String distance, List<String> visits, List<String> obstacles, int crossings, String path) {}
    private final List<Activity> activities;
    private final List<Course> courses;
    public CatalogService(ObjectMapper mapper) throws IOException {
        try (var input = new ClassPathResource("catalog/activities.json").getInputStream()) { activities = List.of(mapper.readValue(input, Activity[].class)); }
        try (var input = new ClassPathResource("catalog/walk-courses.json").getInputStream()) { courses = List.of(mapper.readValue(input, Course[].class)); }
    }
    public List<Activity> activities() { return activities; }
    public Course course(String id) { return courses.stream().filter(course -> course.id().equals(id)).findFirst().orElseThrow(() -> ApiException.badRequest("코스를 다시 골라주세요.")); }
    public List<Course> courses(int minutes, List<String> visits, List<String> avoids) {
        if (!List.of(15, 30, 45).contains(minutes) || !Set.of("park", "postoffice", "flowers").containsAll(visits) || !Set.of("stairs", "slope", "crowded").containsAll(avoids)) throw ApiException.badRequest("시간과 장소 조건을 확인해 주세요.");
        return courses.stream().filter(course -> Math.abs(course.minutes() - minutes) <= 5 && course.visits().containsAll(visits) && Collections.disjoint(course.obstacles(), avoids)).toList();
    }
}
