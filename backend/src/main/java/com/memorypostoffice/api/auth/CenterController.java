package com.memorypostoffice.api.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
class CenterController {
    record MemberInput(@NotBlank @Size(max = 60) String name, @NotBlank @Size(max = 24) String phone) {}
    record AdminLogin(@NotBlank @Size(max = 20) String username, @NotBlank @Size(max = 72) String password) {}
    record CenterInput(@NotBlank @Size(max = 80) String name) {}
    record AdminInput(@NotBlank @Size(max = 60) String name,
        @NotBlank @Pattern(regexp = "[A-Za-z][A-Za-z0-9_]{3,19}") String username,
        @NotBlank @Size(min = 12, max = 72) String password) {}
    record OutcomeInput(@NotNull UUID requestId, @NotBlank @Size(max = 60) String exerciseId,
        @Min(1) @Max(100) int questionNumber, @NotNull Boolean correct) {}

    private final CenterService centers;
    CenterController(CenterService centers) { this.centers = centers; }

    @PostMapping("/auth/member")
    ResponseEntity<AuthDtos.SessionView> member(@Valid @RequestBody MemberInput input) {
        return privateResponse(centers.memberLogin(input.name(), input.phone()));
    }

    @PostMapping("/auth/admin")
    ResponseEntity<AuthDtos.SessionView> admin(@Valid @RequestBody AdminLogin input) {
        return privateResponse(centers.adminLogin(input.username(), input.password()));
    }

    @GetMapping("/centers")
    ResponseEntity<List<CenterService.CenterView>> list(@AuthenticationPrincipal UserPrincipal actor) {
        return privateResponse(centers.centersFor(actor));
    }

    @PostMapping("/centers") @ResponseStatus(HttpStatus.CREATED)
    CenterService.CenterView create(@AuthenticationPrincipal UserPrincipal actor, @Valid @RequestBody CenterInput input) {
        return centers.createCenter(actor, input.name());
    }

    @GetMapping("/centers/{centerId}/people")
    ResponseEntity<List<CenterService.Person>> people(@AuthenticationPrincipal UserPrincipal actor, @PathVariable UUID centerId) {
        return privateResponse(centers.people(actor, centerId));
    }

    @PostMapping("/centers/{centerId}/members") @ResponseStatus(HttpStatus.CREATED)
    CenterService.Person register(@AuthenticationPrincipal UserPrincipal actor, @PathVariable UUID centerId, @Valid @RequestBody MemberInput input) {
        return centers.registerMember(actor, centerId, input.name(), input.phone());
    }

    @PostMapping("/centers/{centerId}/admins") @ResponseStatus(HttpStatus.CREATED)
    CenterService.Person createAdmin(@AuthenticationPrincipal UserPrincipal actor, @PathVariable UUID centerId, @Valid @RequestBody AdminInput input) {
        return centers.createAdmin(actor, centerId, input.name(), input.username(), input.password());
    }

    @GetMapping("/centers/statistics")
    ResponseEntity<List<CenterService.QuestionStats>> stats(@AuthenticationPrincipal UserPrincipal actor,
        @RequestParam(required = false) UUID centerId, @RequestParam(required = false) UUID memberId) {
        return privateResponse(centers.statistics(actor, centerId, memberId));
    }

    @PostMapping("/question-outcomes") @ResponseStatus(HttpStatus.NO_CONTENT)
    void outcome(@AuthenticationPrincipal UserPrincipal actor, @Valid @RequestBody OutcomeInput input) {
        centers.recordOutcome(actor, input.requestId(), input.exerciseId(), input.questionNumber(), input.correct());
    }

    private static <T> ResponseEntity<T> privateResponse(T body) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
    }
}
