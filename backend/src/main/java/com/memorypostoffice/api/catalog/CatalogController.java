package com.memorypostoffice.api.catalog;

import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1")
public class CatalogController {
    private final CatalogService catalog;
    private final com.memorypostoffice.api.activity.ExerciseCatalog exercises;
    public CatalogController(CatalogService catalog, com.memorypostoffice.api.activity.ExerciseCatalog exercises) { this.catalog = catalog; this.exercises = exercises; }
    @GetMapping("/activities/exercises") List<com.memorypostoffice.api.activity.ExerciseCatalog.PublicExercise> exercises() { return exercises.list(); }
    @GetMapping("/activities") List<CatalogService.Activity> activities() { return catalog.activities(); }
    @GetMapping("/walk-courses") Map<String, Object> courses(@RequestParam(defaultValue = "30") int minutes, @RequestParam(defaultValue = "") List<String> visits, @RequestParam(defaultValue = "") List<String> avoids) { return Map.of("mode", "DEMO", "courses", catalog.courses(minutes, visits, avoids)); }
    @GetMapping("/activities/exercises/picture-match-v1") Map<String, Object> exercise() { return Map.of("id", "picture-match-v1", "activityId", "attention", "title", "같은 그림 찾기", "reference", Map.of("color", "#ED9976", "petals", 5), "choices", List.of(Map.of("id", "yellow", "color", "#E9BF55", "petals", 7), Map.of("id", "coral", "color", "#ED9976", "petals", 5), Map.of("id", "blue", "color", "#9DB8C1", "petals", 4))); }
}
