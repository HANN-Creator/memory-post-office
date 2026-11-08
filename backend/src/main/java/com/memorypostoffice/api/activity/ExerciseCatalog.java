package com.memorypostoffice.api.activity;

import com.memorypostoffice.api.common.ApiException;
import java.io.IOException;
import java.util.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class ExerciseCatalog {
    public record Choice(String id, String label, String art) {}
    public record Exercise(String id, String activityId, String kind, String title, String prompt, String cue, List<Choice> choices, String answer, String explanation, List<Choice> reference) {}
    public record PublicExercise(String id, String activityId, String kind, String title, String prompt, String cue, List<Choice> choices, List<Choice> reference) {}
    public record Grade(boolean correct, boolean scored, String title, String feedback) {}
    private static final Map<String, List<String>> WORKSHEET_IDS = Map.of(
            "attention", List.of("worksheet-attention-1", "worksheet-attention-2", "worksheet-attention-5", "worksheet-attention-6", "worksheet-attention-10", "worksheet-attention-11", "worksheet-attention-16", "worksheet-attention-17", "worksheet-attention-21", "worksheet-attention-24", "worksheet-attention-38", "worksheet-attention-39", "worksheet-attention-40", "worksheet-attention-45", "worksheet-attention-49", "worksheet-attention-50", "worksheet-attention-58", "worksheet-attention-65", "worksheet-attention-74", "worksheet-attention-77", "worksheet-attention-78", "worksheet-attention-88", "worksheet-attention-95", "worksheet-attention-100"),
            "language", List.of("worksheet-language-7", "worksheet-language-13", "worksheet-language-14", "worksheet-language-20", "worksheet-language-26", "worksheet-language-31", "worksheet-language-35", "worksheet-language-41", "worksheet-language-46", "worksheet-language-57", "worksheet-language-60", "worksheet-language-61", "worksheet-language-68", "worksheet-language-72", "worksheet-language-82", "worksheet-language-90", "worksheet-language-92"),
            "memory", List.of("worksheet-memory-86"),
            "reminiscence", List.of("worksheet-reminiscence-12", "worksheet-reminiscence-34", "worksheet-reminiscence-43", "worksheet-reminiscence-56", "worksheet-reminiscence-59", "worksheet-reminiscence-85", "worksheet-reminiscence-93"),
            "spatial", List.of("worksheet-spatial-3", "worksheet-spatial-4", "worksheet-spatial-8", "worksheet-spatial-8-part-1", "worksheet-spatial-15", "worksheet-spatial-18", "worksheet-spatial-19", "worksheet-spatial-25", "worksheet-spatial-27", "worksheet-spatial-29", "worksheet-spatial-32", "worksheet-spatial-33", "worksheet-spatial-36", "worksheet-spatial-44", "worksheet-spatial-47", "worksheet-spatial-51", "worksheet-spatial-64", "worksheet-spatial-75", "worksheet-spatial-76", "worksheet-spatial-79", "worksheet-spatial-80", "worksheet-spatial-84", "worksheet-spatial-87", "worksheet-spatial-89", "worksheet-spatial-97", "worksheet-spatial-98"),
            "sequence", List.of("worksheet-sequence-28", "worksheet-sequence-30", "worksheet-sequence-42", "worksheet-sequence-48", "worksheet-sequence-52", "worksheet-sequence-62", "worksheet-sequence-63", "worksheet-sequence-67", "worksheet-sequence-67-part-1", "worksheet-sequence-71", "worksheet-sequence-73", "worksheet-sequence-81", "worksheet-sequence-83", "worksheet-sequence-91", "worksheet-sequence-94", "worksheet-sequence-96", "worksheet-sequence-99", "worksheet-sequence-101")
    );
    private final List<Exercise> exercises;
    public ExerciseCatalog(ObjectMapper mapper) throws IOException {
        try (var input = new ClassPathResource("catalog/exercises.json").getInputStream()) { exercises = List.of(mapper.readValue(input, Exercise[].class)); }
    }
    public List<PublicExercise> list() { return exercises.stream().map(e -> new PublicExercise(e.id, e.activityId, e.kind, e.title, e.prompt, e.cue, e.choices, e.reference)).toList(); }
    public List<String> idsForActivity(String activityId) {
        var ids = new ArrayList<String>();
        ids.addAll(WORKSHEET_IDS.getOrDefault(activityId, List.of()));
        if (activityId.equals("attention")) {
            ids.add("finger-exercise-step1");
            ids.add("finger-exercise-step2");
            ids.add("rps-color-worksheet-5");
            ids.add("gostop-score-worksheet-6");
            ids.add("picture-match-v1");
        }
        if (activityId.equals("spatial")) {
            ids.add("shape-connect-worksheet-1");
            ids.add("flower-shadow-worksheet-4");
        }
        for (var exercise : exercises) if (activityId.equals(exercise.activityId)) ids.add(exercise.id);
        return ids;
    }
    public Grade grade(String id, String answer) {
        if (WORKSHEET_IDS.values().stream().anyMatch(ids -> ids.contains(id))) {
            String number = id.replaceFirst("^worksheet-[^-]+-", "").replace("-part-", "-");
            return new Grade(true, false, "학습지 활동 · " + number + "번", "학습지를 풀고 활동 기록을 남겼어요.");
        }
        if (id.equals("finger-exercise-step1")) {
            if (!answer.equals("completed")) throw ApiException.badRequest("운동을 마친 뒤 다시 시도해 주세요.");
            return new Grade(true, false, "손가락 운동하기 · 1단계", "네 세트의 손가락 운동을 마쳤어요.");
        }
        if (id.equals("finger-exercise-step2")) {
            if (!answer.equals("completed")) throw ApiException.badRequest("운동을 마친 뒤 다시 시도해 주세요.");
            return new Grade(true, false, "손가락 운동하기 · 2단계", "왼손과 오른손을 번갈아 20회 움직였어요.");
        }
        if (id.equals("rps-color-worksheet-5")) {
            if (!answer.matches("(rock|paper|scissors)(,(rock|paper|scissors)){2}")) throw ApiException.badRequest("세 손의 색칠 결과를 확인해 주세요.");
            boolean correct = answer.equals("rock,paper,scissors");
            return new Grade(correct, true, "가위바위보 색칠하기 · 5번", correct ? "지는 손 세 개를 찾아 같은 색으로 칠했어요." : "어떤 손이 지는지 다시 살펴봐요.");
        }
        if (id.equals("gostop-score-worksheet-6")) {
            if (!answer.matches("8|9|10|11")) throw ApiException.badRequest("점수 보기 중에서 다시 골라 주세요.");
            boolean correct = answer.equals("10");
            return new Grade(correct, true, "고스톱 점수 계산하기 · 6번", correct ? "광 4점, 고도리 5점, 피 1점을 더해 10점이에요." : "광·고도리·피 점수를 다시 더해 보세요.");
        }
        if (id.equals("shape-connect-worksheet-1")) {
            if (!answer.equals("completed")) throw ApiException.badRequest("모든 모양을 연결한 뒤 다시 시도해 주세요.");
            return new Grade(true, false, "같은 모양 연결하기 · 1번", "세 그림에서 같은 모양 열두 쌍을 연결했어요.");
        }
        if (id.equals("flower-shadow-worksheet-4")) {
            if (!answer.matches("[1-4](,[1-4]){4}")) throw ApiException.badRequest("다섯 그림자의 답을 확인해 주세요.");
            boolean correct = answer.equals("1,2,4,1,4");
            return new Grade(correct, true, "같은 그림의 그림자 찾기 · 4번", correct ? "다섯 꽃의 그림자를 모두 찾았어요." : "꽃과 잎의 모양을 다시 살펴봐요.");
        }
        if (id.equals("picture-match-v1")) {
            if (!Set.of("yellow", "coral", "blue").contains(answer)) throw ApiException.badRequest("그림을 다시 골라주세요.");
            return new Grade(answer.equals("coral"), true, "같은 그림 찾기", "꽃잎 다섯 장인 주황 꽃이 같은 그림이에요.");
        }
        var exercise = exercises.stream().filter(e -> e.id.equals(id)).findFirst().orElseThrow(() -> ApiException.badRequest("활동을 다시 선택해 주세요."));
        if (exercise.kind.equals("reflection")) return new Grade(true, false, exercise.title, exercise.explanation);
        var validIds = exercise.choices.stream().map(Choice::id).toList();
        if (exercise.kind.equals("sequence")) {
            var selected = Arrays.asList(answer.split(",", -1));
            if (selected.size() != validIds.size() || new HashSet<>(selected).size() != validIds.size() || !validIds.containsAll(selected)) throw ApiException.badRequest("모든 순서 카드를 한 번씩 골라주세요.");
        } else if (!validIds.contains(answer)) throw ApiException.badRequest("보기 중에서 골라주세요.");
        return new Grade(exercise.answer.equals(answer), true, exercise.title, exercise.explanation);
    }
}
