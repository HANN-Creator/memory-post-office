package com.memorypostoffice.api.auth;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}
    public record Signup(@NotBlank @Size(max = 60) String name, @Pattern(regexp = "[A-Za-z][A-Za-z0-9_]{3,19}") String username, @NotBlank @Email @Size(max = 254) String email, @NotBlank @Size(min = 8, max = 64) String password) {}
    public record Login(@NotBlank @Size(max = 254) String identifier, @NotBlank @Size(max = 64) String password) {}
    public record UpdateProfile(@NotBlank @Size(max = 60) String name) {}
    public record Recovery(@NotBlank @Email @Size(max = 254) String email, @NotBlank @Pattern(regexp = "identifier|password") String mode) {}
    public record Reset(@NotNull UUID challengeId, @NotBlank @Pattern(regexp = "[0-9]{6}") String code, @NotBlank @Size(min = 8, max = 64) String password) {}
    public record UserView(UUID id, String name, String username, String email, Instant createdAt, AccountRole role, UUID centerId) {
        public static UserView of(UserAccount user) {
            return new UserView(user.id, user.name, user.username, user.email, user.createdAt, user.role, user.centerId);
        }
    }
    public record SessionView(String accessToken, String tokenType, Instant expiresAt, UserView user) {}
    public record RecoveryView(UUID challengeId, String message) {}
}
