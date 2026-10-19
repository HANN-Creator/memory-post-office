package com.memorypostoffice.api.membership;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name = "payment_orders")
public class PaymentOrder {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false) public UUID userId;
    @Column(nullable = false) public UUID requestId;
    @Column(nullable = false, length = 30) public String planId = "monthly";
    @Column(nullable = false) public int amount;
    @Column(nullable = false, length = 3) public String currency = "KRW";
    @Column(nullable = false, length = 20) public String status = "PENDING";
    @Column(length = 200, unique = true) public String paymentKey;
    @Column(nullable = false) public Instant createdAt = Instant.now();
    public Instant paidAt;
    protected PaymentOrder() {}
    public PaymentOrder(UUID userId, UUID requestId, int amount) { this.userId = userId; this.requestId = requestId; this.amount = amount; }
}
