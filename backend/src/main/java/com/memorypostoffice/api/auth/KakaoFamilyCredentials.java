package com.memorypostoffice.api.auth;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
class KakaoFamilyCredentials {
    private static final int NONCE_LENGTH = 12;
    private final SecureRandom random = new SecureRandom();
    private final SecretKeySpec key;
    private final ObjectMapper json;

    KakaoFamilyCredentials(@Value("${app.kakao.client-secret:}") String secret, ObjectMapper json) throws GeneralSecurityException {
        this.json = json;
        if (secret.isBlank()) {
            key = null;
        } else {
            var hmac = Mac.getInstance("HmacSHA256");
            hmac.init(new SecretKeySpec(secret.trim().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            key = new SecretKeySpec(hmac.doFinal("memory-post-office/kakao-family/v1".getBytes(StandardCharsets.UTF_8)), "AES");
        }
    }

    String seal(UUID owner, KakaoLoginGateway.Credentials value) {
        byte[] nonce = new byte[NONCE_LENGTH];
        random.nextBytes(nonce);
        try {
            byte[] data = cipher(Cipher.ENCRYPT_MODE, nonce, owner).doFinal(json.writeValueAsBytes(value));
            return Base64.getEncoder().encodeToString(ByteBuffer.allocate(nonce.length + data.length).put(nonce).put(data).array());
        } catch (GeneralSecurityException error) {
            throw new IllegalStateException("Could not encrypt Kakao family credentials", error);
        }
    }

    KakaoLoginGateway.Credentials open(UUID owner, String value) {
        try {
            var buffer = ByteBuffer.wrap(Base64.getDecoder().decode(value));
            byte[] nonce = new byte[NONCE_LENGTH];
            buffer.get(nonce);
            byte[] data = new byte[buffer.remaining()];
            buffer.get(data);
            return json.readValue(cipher(Cipher.DECRYPT_MODE, nonce, owner).doFinal(data), KakaoLoginGateway.Credentials.class);
        } catch (GeneralSecurityException | java.nio.BufferUnderflowException | IllegalArgumentException | tools.jackson.core.JacksonException error) {
            throw KakaoLoginGateway.consentRequired();
        }
    }

    private Cipher cipher(int mode, byte[] nonce, UUID owner) throws GeneralSecurityException {
        var cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(mode, key, new GCMParameterSpec(128, nonce));
        cipher.updateAAD(owner.toString().getBytes(StandardCharsets.UTF_8));
        return cipher;
    }
}
