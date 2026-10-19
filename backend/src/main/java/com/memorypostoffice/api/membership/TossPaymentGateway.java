package com.memorypostoffice.api.membership;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
public class TossPaymentGateway implements PaymentGateway {
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).followRedirects(HttpClient.Redirect.NEVER).build();
    private final ObjectMapper mapper;
    private final boolean enabled;
    private final String secretKey;
    private final String clientKey;
    public TossPaymentGateway(ObjectMapper mapper, @Value("${app.payment.enabled:false}") boolean enabled, @Value("${app.payment.secret-key:}") String secretKey, @Value("${app.payment.client-key:}") String clientKey) { this.mapper = mapper; this.enabled = enabled; this.secretKey = secretKey; this.clientKey = clientKey; }
    @Override public boolean configured() { return enabled && !secretKey.isBlank() && !clientKey.isBlank(); }
    @Override public Confirmation confirm(String orderId, String paymentKey, int amount) {
        if (!configured()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "PAYMENTS_NOT_CONFIGURED", "결제 연결을 준비하고 있어요.");
        try {
            String body = mapper.writeValueAsString(Map.of("orderId", orderId, "paymentKey", paymentKey, "amount", amount));
            var request = HttpRequest.newBuilder(URI.create("https://api.tosspayments.com/v1/payments/confirm"))
                .timeout(Duration.ofSeconds(15)).header("Content-Type", "application/json")
                .header("Authorization", "Basic " + Base64.getEncoder().encodeToString((secretKey + ":").getBytes(StandardCharsets.UTF_8)))
                .header("Idempotency-Key", orderId).POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) throw unavailable();
            var result = mapper.readTree(response.body());
            return new Confirmation(result.path("orderId").asText(), result.path("paymentKey").asText(), result.path("totalAmount").asInt(-1), result.path("currency").asText(), result.path("status").asText());
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); throw unavailable(); }
        catch (java.io.IOException | tools.jackson.core.JacksonException e) { throw unavailable(); }
    }
    private ApiException unavailable() { return new ApiException(HttpStatus.BAD_GATEWAY, "PAYMENT_NOT_CONFIRMED", "결제 승인을 확인하지 못했어요. 새 주문을 만들기 전에 같은 주문으로 다시 확인해 주세요."); }
}
