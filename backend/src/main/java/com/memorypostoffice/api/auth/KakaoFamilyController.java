package com.memorypostoffice.api.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
    record Send(@NotNull UUID recipientId, @NotNull UUID requestId, @NotBlank @Size(max = 120) String activityTitle,
                UUID imageId, @Min(1) @Max(100) Integer questionNumber) {}
    record Upload(@NotBlank @Size(max = FamilyShareImages.MAX_ENCODED_LENGTH) String jpeg) {}
    record Uploaded(UUID id) {}

    private final KakaoFamilyService family;
    private final FamilyShareImages images;

    KakaoFamilyController(KakaoFamilyService family, FamilyShareImages images) {
        this.family = family;
        this.images = images;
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
        family.send(user.id(), input.recipientId(), input.requestId(), input.activityTitle(), input.imageId(), input.questionNumber());
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    @PostMapping("/images")
    ResponseEntity<Uploaded> upload(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Upload input) {
        family.checkAvailable(user.id());
        return privateResponse(new Uploaded(images.add(user.id(), input.jpeg())));
    }

    private static <T> ResponseEntity<T> privateResponse(T body) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(body);
    }
}
