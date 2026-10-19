package com.memorypostoffice.api.membership;

import com.memorypostoffice.api.auth.*;
import com.memorypostoffice.api.common.ApiException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {
    public record Plan(String id, String title, int days, Integer amount, String currency, boolean checkoutEnabled) {}
    public record OrderView(UUID id, String orderName, int amount, String currency, String status, String clientKey, Instant createdAt, Instant paidAt) {}
    public record MembershipView(boolean active, Instant validUntil) {}
    private final PaymentGateway gateway; private final OrderRepository orders; private final MembershipRepository memberships; private final UserRepository users;
    private final int price; private final String clientKey;
    public PaymentService(PaymentGateway gateway, OrderRepository orders, MembershipRepository memberships, UserRepository users, @Value("${app.payment.monthly-price:0}") int price, @Value("${app.payment.client-key:}") String clientKey) { this.gateway = gateway; this.orders = orders; this.memberships = memberships; this.users = users; this.price = price; this.clientKey = clientKey; }
    public Plan plan() { return new Plan("monthly", "추억우체국 30일 이용권", 30, price > 0 ? price : null, "KRW", gateway.configured() && price >= 100 && price <= 1_000_000); }
    private void requireConfigured() { if (!plan().checkoutEnabled()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "PAYMENTS_NOT_CONFIGURED", "이용권 가격과 결제 연결을 준비하고 있어요."); }
    private OrderView view(PaymentOrder row) { return new OrderView(row.id, plan().title(), row.amount, row.currency, row.status, clientKey, row.createdAt, row.paidAt); }
    @Transactional(readOnly = true)
    public com.memorypostoffice.api.common.PageResult<OrderView> list(UserPrincipal user, int page, int size) { return com.memorypostoffice.api.common.PageResult.of(orders.findByUserId(user.id(), com.memorypostoffice.api.common.PageResult.request(page, size)).map(this::view)); }
    @Transactional
    public OrderView create(UserPrincipal user, UUID requestId) {
        requireConfigured(); users.lockById(user.id()).orElseThrow(ApiException::unauthorized);
        return view(orders.findByUserIdAndRequestId(user.id(), requestId).orElseGet(() -> orders.save(new PaymentOrder(user.id(), requestId, price))));
    }
    @Transactional(readOnly = true)
    public OrderView get(UserPrincipal user, UUID id) { return view(orders.findByIdAndUserId(id, user.id()).orElseThrow(ApiException::notFound)); }
    @Transactional
    public OrderView confirm(UserPrincipal user, UUID id, String paymentKey, int amount) {
        requireConfigured(); users.lockById(user.id()).orElseThrow(ApiException::unauthorized);
        var order = orders.findByIdAndUserId(id, user.id()).orElseThrow(ApiException::notFound);
        if (order.amount != amount) throw ApiException.badRequest("주문 금액과 결제 금액이 달라요.");
        if (order.status.equals("PAID")) {
            if (!paymentKey.equals(order.paymentKey)) throw ApiException.badRequest("이미 승인된 주문과 결제 정보가 달라요.");
            return view(order);
        }
        if (order.createdAt.plus(30, ChronoUnit.MINUTES).isBefore(Instant.now())) throw ApiException.badRequest("주문 시간이 지났어요. 결제 상태를 확인한 뒤 다시 주문해 주세요.");
        var confirmation = gateway.confirm(order.id.toString(), paymentKey, order.amount);
        if (!order.id.toString().equals(confirmation.orderId()) || !paymentKey.equals(confirmation.paymentKey()) || confirmation.amount() != order.amount || !confirmation.currency().equals("KRW") || !confirmation.status().equals("DONE")) throw new ApiException(HttpStatus.BAD_GATEWAY, "PAYMENT_VERIFICATION_FAILED", "승인 결과가 주문 정보와 맞지 않아 이용권을 발급하지 않았어요.");
        order.status = "PAID"; order.paymentKey = paymentKey; order.paidAt = Instant.now();
        var membership = memberships.findById(user.id()).orElseGet(() -> new Membership(user.id(), Instant.now()));
        membership.validUntil = (membership.validUntil.isAfter(Instant.now()) ? membership.validUntil : Instant.now()).plus(30, ChronoUnit.DAYS);
        memberships.save(membership);
        return view(order);
    }
    @Transactional(readOnly = true)
    public MembershipView membership(UserPrincipal user) { return memberships.findById(user.id()).map(row -> new MembershipView(row.validUntil.isAfter(Instant.now()), row.validUntil)).orElse(new MembershipView(false, null)); }
}
