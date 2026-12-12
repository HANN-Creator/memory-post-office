package com.memorypostoffice.api.auth;
import java.util.UUID;
public record UserPrincipal(UUID id, String sessionHash, AccountRole role, UUID centerId) {}
