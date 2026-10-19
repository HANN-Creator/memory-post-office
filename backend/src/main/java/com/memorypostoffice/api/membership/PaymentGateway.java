package com.memorypostoffice.api.membership;
public interface PaymentGateway {
    record Confirmation(String orderId, String paymentKey, int amount, String currency, String status) {}
    boolean configured();
    Confirmation confirm(String orderId, String paymentKey, int amount);
}
