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
    private final List<Exercise> exercises;
    public ExerciseCatalog(ObjectMapper mapper) throws IOException {
        try (var input = new ClassPathResource("catalog/exercises.json").getInputStream()) { exercises = List.of(mapper.readValue(input, Exercise[].class)); }
    }
    public List<PublicExercise> list() { return exercises.stream().map(e -> new PublicExercise(e.id, e.activityId, e.kind, e.title, e.prompt, e.cue, e.choices, e.reference)).toList(); }
    public List<String> idsForActivity(String activityId) {
        var ids = new ArrayList<String>();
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
