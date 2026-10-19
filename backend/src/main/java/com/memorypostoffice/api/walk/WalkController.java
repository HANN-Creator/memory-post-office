package com.memorypostoffice.api.walk;
import com.memorypostoffice.api.auth.*;
import com.memorypostoffice.api.catalog.CatalogService;
import com.memorypostoffice.api.common.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/walk-records")
public class WalkController {
    public record Submit(@NotNull UUID requestId, @NotBlank @Size(max = 60) String courseId, @NotNull @Min(0) @Max(86400) Integer durationSeconds) {}
    public record WalkView(UUID id, String courseId, int durationSeconds, String mode, Instant createdAt) { static WalkView of(WalkRecord row) { return new WalkView(row.id, row.courseId, row.durationSeconds, row.mode, row.createdAt); } }
    private final WalkRepository walks; private final UserRepository users; private final CatalogService catalog;
    public WalkController(WalkRepository walks, UserRepository users, CatalogService catalog) { this.walks = walks; this.users = users; this.catalog = catalog; }
    @PostMapping @Transactional @ResponseStatus(HttpStatus.CREATED)
    WalkView save(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Submit input) {
        catalog.course(input.courseId()); users.lockById(user.id()).orElseThrow(ApiException::unauthorized);
        var previous = walks.findByUserIdAndRequestId(user.id(), input.requestId());
        if (previous.isPresent()) {
            var row = previous.get();
            if (!row.courseId.equals(input.courseId()) || row.durationSeconds != input.durationSeconds()) throw new ApiException(HttpStatus.CONFLICT, "IDEMPOTENCY_CONFLICT", "이미 저장된 체험과 요청 내용이 달라요.");
            return WalkView.of(row);
        }
        return WalkView.of(walks.save(new WalkRecord(user.id(), input.requestId(), input.courseId(), input.durationSeconds())));
    }
    @GetMapping @Transactional(readOnly = true)
    PageResult<WalkView> list(@AuthenticationPrincipal UserPrincipal user, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return PageResult.of(walks.findByUserId(user.id(), PageResult.request(page, size)).map(WalkView::of)); }
}
