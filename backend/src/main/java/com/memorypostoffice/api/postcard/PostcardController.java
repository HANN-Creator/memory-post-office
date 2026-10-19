package com.memorypostoffice.api.postcard;
import com.memorypostoffice.api.auth.UserPrincipal;
import com.memorypostoffice.api.common.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/postcards")
public class PostcardController {
    public record Create(@NotBlank @Size(max = 80) String title, @NotBlank @Size(max = 2000) String message, @NotBlank @Pattern(regexp = "postoffice|walk|activities") String theme) {}
    public record Update(@NotBlank @Size(max = 80) String title, @NotBlank @Size(max = 2000) String message, @NotBlank @Pattern(regexp = "postoffice|walk|activities") String theme, @NotNull @Min(0) Long version) {}
    public record CardView(UUID id, String title, String message, String theme, long version, Instant createdAt, Instant updatedAt) { static CardView of(Postcard row) { return new CardView(row.id, row.title, row.message, row.theme, row.version, row.createdAt, row.updatedAt); } }
    private final PostcardRepository postcards;
    public PostcardController(PostcardRepository postcards) { this.postcards = postcards; }
    private Postcard owned(UUID id, UserPrincipal user) { return postcards.findByIdAndUserId(id, user.id()).orElseThrow(ApiException::notFound); }
    @GetMapping @Transactional(readOnly = true)
    PageResult<CardView> list(@AuthenticationPrincipal UserPrincipal user, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return PageResult.of(postcards.findByUserId(user.id(), PageResult.request(page, size)).map(CardView::of)); }
    @GetMapping("/{id}") @Transactional(readOnly = true) CardView get(@AuthenticationPrincipal UserPrincipal user, @PathVariable UUID id) { return CardView.of(owned(id, user)); }
    @PostMapping @Transactional @ResponseStatus(HttpStatus.CREATED) CardView create(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody Create input) { return CardView.of(postcards.save(new Postcard(user.id(), input.title().trim(), input.message().trim(), input.theme()))); }
    @PutMapping("/{id}") @Transactional CardView update(@AuthenticationPrincipal UserPrincipal user, @PathVariable UUID id, @Valid @RequestBody Update input) {
        var row = owned(id, user);
        if (row.version != input.version()) throw new ApiException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "다른 곳에서 수정된 엽서예요. 다시 불러와 주세요.");
        row.title = input.title().trim(); row.message = input.message().trim(); row.theme = input.theme(); row.updatedAt = Instant.now();
        return CardView.of(postcards.saveAndFlush(row));
    }
    @DeleteMapping("/{id}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT) void delete(@AuthenticationPrincipal UserPrincipal user, @PathVariable UUID id) { postcards.delete(owned(id, user)); }
}
