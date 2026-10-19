package com.memorypostoffice.api.membership;
import com.memorypostoffice.api.auth.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1")
public class PaymentController {
    public record OrderInput(@NotNull UUID requestId, @NotBlank @Pattern(regexp = "monthly") String planId) {}
    public record ConfirmInput(@NotNull UUID orderId, @NotBlank @Size(max = 200) String paymentKey, @NotNull @Min(1) Integer amount) {}
    private final PaymentService payments;
    public PaymentController(PaymentService payments) { this.payments = payments; }
    @GetMapping("/membership/plans") List<PaymentService.Plan> plans() { return List.of(payments.plan()); }
    @GetMapping("/membership") PaymentService.MembershipView membership(@AuthenticationPrincipal UserPrincipal user) { return payments.membership(user); }
    @PostMapping("/payments/orders") @ResponseStatus(HttpStatus.CREATED) PaymentService.OrderView create(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody OrderInput input) { return payments.create(user, input.requestId()); }
    @GetMapping("/payments/orders/{id}") PaymentService.OrderView get(@AuthenticationPrincipal UserPrincipal user, @PathVariable UUID id) { return payments.get(user, id); }
    @GetMapping("/payments/orders") com.memorypostoffice.api.common.PageResult<PaymentService.OrderView> list(@AuthenticationPrincipal UserPrincipal user, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return payments.list(user, page, size); }
    @PostMapping("/payments/confirm") PaymentService.OrderView confirm(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody ConfirmInput input) { return payments.confirm(user, input.orderId(), input.paymentKey(), input.amount()); }
}
