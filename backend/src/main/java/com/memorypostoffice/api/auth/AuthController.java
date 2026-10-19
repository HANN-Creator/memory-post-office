package com.memorypostoffice.api.auth;

import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import static com.memorypostoffice.api.auth.AuthDtos.*;

@RestController @RequestMapping("/api/v1")
public class AuthController {
    private final AuthService auth;
    public AuthController(AuthService auth) { this.auth = auth; }
    @PostMapping("/auth/signup") @ResponseStatus(HttpStatus.CREATED) SessionView signup(@Valid @RequestBody Signup input) { return auth.signup(input); }
    @PostMapping("/auth/login") SessionView login(@Valid @RequestBody Login input) { return auth.login(input); }
    @PostMapping("/auth/logout") @ResponseStatus(HttpStatus.NO_CONTENT) void logout(@AuthenticationPrincipal UserPrincipal user) { auth.logout(user); }
    @GetMapping("/me") UserView me(@AuthenticationPrincipal UserPrincipal user) { return auth.me(user); }
    @PutMapping("/me") UserView update(@AuthenticationPrincipal UserPrincipal user, @Valid @RequestBody UpdateProfile input) { return auth.update(user, input); }
    @PostMapping("/auth/recovery") @ResponseStatus(HttpStatus.ACCEPTED) RecoveryView recovery(@Valid @RequestBody Recovery input) { return auth.recover(input); }
    @PostMapping("/auth/password/reset") Map<String, String> reset(@Valid @RequestBody Reset input) { auth.reset(input); return Map.of("message", "비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요."); }
}
