package com.memorypostoffice.api.activity;

import com.memorypostoffice.api.auth.*;
import com.memorypostoffice.api.common.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/activity-attempts")
public class ActivityController {
    public record Submit(@NotNull UUID requestId, @NotBlank @Size(max = 60) String exerciseId, @NotBlank @Size(max = 2000) String answer, Instant completedAt) {}
    public record AttemptView(UUID id, String exerciseId, String answer, boolean correct, boolean scored, String title, String feedback, Instant createdAt) {}
    public record LatestActivityView(String exerciseId, String title, Instant createdAt) {}
    private final AttemptRepository attempts; private final UserRepository users; private final ExerciseCatalog catalog;
    public ActivityController(AttemptRepository attempts, UserRepository users, ExerciseCatalog catalog) { this.attempts = attempts; this.users = users; this.catalog = catalog; }
    private AttemptView view(ActivityAttempt row) { var grade = catalog.grade(row.exerciseId, row.answer); return new AttemptView(row.id, row.exerciseId, row.answer, row.correct, grade.scored(), grade.title(), grade.feedback(), row.createdAt); }
    private AttemptView historyView(ActivityAttempt row) {
        try {
            return view(row);
        } catch (ApiException error) {
            // Entries saved before the exercise or its answer format changed remain readable.
            if (error.status != HttpStatus.BAD_REQUEST) throw error;
            String title = ExerciseCatalog.GOSTOP_ID.equals(row.exerciseId) ? ExerciseCatalog.GOSTOP_TITLE : "이전 인지활동";
            return new AttemptView(row.id, row.exerciseId, row.answer, row.correct, true,
                    title, "이전에 저장한 활동 기록이에요.", row.createdAt);
        }
    }
    @PostMapping @Transactional @ResponseStatus(HttpStatus.CREATED)
    AttemptView submit(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Submit input) {
        users.lockById(user.id()).orElseThrow(ApiException::unauthorized);
        var previous = attempts.findByUserIdAndRequestId(user.id(), input.requestId());
        if (previous.isPresent()) {
            var row = previous.get();
            if (!row.answer.equals(input.answer()) || !row.exerciseId.equals(input.exerciseId())) throw new ApiException(HttpStatus.CONFLICT, "IDEMPOTENCY_CONFLICT", "같은 요청 번호로 다른 답을 저장할 수 없어요.");
            return historyView(row);
        }
        var grade = catalog.grade(input.exerciseId(), input.answer());
        var row = new ActivityAttempt(user.id(), input.requestId(), input.exerciseId(), input.answer(), grade.correct());
        if (input.completedAt() != null && input.completedAt().isBefore(row.createdAt) &&
                catalog.isPracticeCheckpoint(input.exerciseId(), input.answer())) {
            row.createdAt = input.completedAt();
        }
        return view(attempts.save(row));
    }
    @GetMapping @Transactional(readOnly = true)
    PageResult<AttemptView> list(@AuthenticationPrincipal UserPrincipal user, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return PageResult.of(attempts.findByUserId(user.id(), PageResult.request(page, size)).map(this::historyView)); }
    @GetMapping("/latest-by-activity") @Transactional(readOnly = true)
    Map<String, LatestActivityView> latestByActivity(@AuthenticationPrincipal UserPrincipal user) {
        var latest = new LinkedHashMap<String, LatestActivityView>();
        for (var activityId : List.of("attention", "language", "memory", "reminiscence", "spatial", "sequence")) {
            attempts.findFirstByUserIdAndExerciseIdInOrderByCreatedAtDescIdDesc(user.id(), catalog.idsForActivity(activityId))
                    .ifPresent(attempt -> latest.put(activityId, new LatestActivityView(attempt.exerciseId, historyView(attempt).title(), attempt.createdAt)));
        }
        return latest;
    }
}
