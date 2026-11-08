package com.memorypostoffice.api.activity;

import java.io.IOException;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class WorksheetCatalog {
    public record Worksheet(String id, String title, String activityId) {}

    private final Map<String, Worksheet> worksheets;

    public WorksheetCatalog(ObjectMapper mapper) throws IOException {
        try (var input = new ClassPathResource("catalog/worksheets.json").getInputStream()) {
            worksheets = java.util.List.of(mapper.readValue(input, Worksheet[].class)).stream()
                .collect(Collectors.toUnmodifiableMap(Worksheet::id, Function.identity()));
        }
    }

    public Worksheet find(String id) { return worksheets.get(id); }
}
