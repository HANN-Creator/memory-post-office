package com.memorypostoffice.api.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me/kakao-family")
class KakaoFamilyController {
    record Select(@NotNull UUID recipientId) {}
    record Send(@NotNull UUID recipientId, @NotNull UUID requestId, @NotBlank @Size(max = 120) String activityTitle) {}

    private final KakaoFamilyService family;

    KakaoFamilyController(KakaoFamilyService family) {
        this.family = family;
    }

    @GetMapping
    ResponseEntity<KakaoFamilyService.Settings> settings(@AuthenticationPrincipal UserPrincipal user) {
        return privateResponse(family.settings(user.id()));
    }

    @GetMapping("/friends")
    ResponseEntity<List<KakaoFamilyService.Recipient>> friends(@AuthenticationPrincipal UserPrincipal user) {
        return privateResponse(family.friends(user.id()));
    }

    @PutMapping("/recipient")
    ResponseEntity<KakaoFamilyService.Settings> select(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Select input) {
        return privateResponse(family.select(user.id(), input.recipientId()));
    }

    @DeleteMapping("/recipient")
    ResponseEntity<KakaoFamilyService.Settings> remove(@AuthenticationPrincipal UserPrincipal user) {
        return privateResponse(family.removeRecipient(user.id()));
    }

    @PostMapping("/messages")
    ResponseEntity<Void> send(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Send input) {
        family.send(user.id(), input.recipientId(), input.requestId(), input.activityTitle());
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    private static <T> ResponseEntity<T> privateResponse(T body) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
    }
}
