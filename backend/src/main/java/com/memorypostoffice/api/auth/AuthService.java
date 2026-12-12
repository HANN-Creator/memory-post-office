package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.memorypostoffice.api.auth.AuthDtos.*;

@Service
public class AuthService {
    private static final String KAKAO_DEFAULT_NAME = "카카오 사용자";
    private final UserRepository users;
    private final SessionRepository sessions;
    private final RecoveryRepository recovery;
    private final PasswordEncoder passwords;
    private final TokenService tokens;
    private final JavaMailSender mail;
    private final String dummyHash;
    @Value("${app.session-hours:12}") private int sessionHours;
    @Value("${app.mail-enabled:false}") private boolean mailEnabled;
    @Value("${app.mail-from:}") private String mailFrom;
    public AuthService(UserRepository users, SessionRepository sessions, RecoveryRepository recovery, PasswordEncoder passwords, TokenService tokens, JavaMailSender mail) {
        this.users = users; this.sessions = sessions; this.recovery = recovery; this.passwords = passwords; this.tokens = tokens; this.mail = mail;
        this.dummyHash = passwords.encode(tokens.generate());
    }
    private String email(String value) { return value.trim().toLowerCase(Locale.ROOT); }
    private String username(String value) { return value == null ? null : value.trim().toLowerCase(Locale.ROOT); }
    private void checkPassword(String value) { if (value.getBytes(StandardCharsets.UTF_8).length > 72) throw ApiException.badRequest("비밀번호는 영문·숫자 기준 64자, UTF-8 기준 72바이트 이내로 입력해 주세요."); }
    @Transactional
    public SessionView signup(Signup input) {
        checkPassword(input.password());
        String address = email(input.email());
        String loginName = username(input.username());
        if (users.existsByEmail(address)) throw new ApiException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "이미 가입한 이메일이에요. 로그인해 주세요.");
        if (loginName != null && users.existsByUsername(loginName)) throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.");
        var user = users.saveAndFlush(new UserAccount(input.name().trim(), loginName, address, passwords.encode(input.password())));
        return issue(user);
    }
    @Transactional
    public SessionView login(Login input) {
        checkPassword(input.password());
        String identifier = email(input.identifier());
        var user = identifier.contains("@") ? users.findByEmail(identifier) : users.findByUsername(identifier);
        user = user.filter(value -> value.role == AccountRole.LEGACY);
        boolean valid = passwords.matches(input.password(), user.map(value -> value.passwordHash).orElse(dummyHash));
        if (user.isEmpty() || !valid) throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "아이디 또는 이메일 주소와 비밀번호를 다시 확인해 주세요.");
        return issue(user.get());
    }
    @Transactional
    public SessionView loginWithKakao(long kakaoId, String nickname) {
        var name = nickname == null || nickname.isBlank() ? KAKAO_DEFAULT_NAME : nickname;
        var user = users.lockByKakaoId(kakaoId).orElseGet(() -> users.saveAndFlush(new UserAccount(kakaoId, name)));
        if (KAKAO_DEFAULT_NAME.equals(user.name)) user.name = name;
        return issue(user);
    }
    SessionView issue(UserAccount user) {
        sessions.deleteByExpiresAtBefore(Instant.now());
        String token = tokens.generate();
        Instant expiry = Instant.now().plusSeconds(sessionHours * 3600L);
        sessions.save(new LoginSession(tokens.hash(token), user.id, expiry));
        return new SessionView(token, "Bearer", expiry, UserView.of(user));
    }
    @Transactional public void logout(UserPrincipal principal) { sessions.deleteById(principal.sessionHash()); }
    @Transactional(readOnly = true) public UserView me(UserPrincipal principal) { return UserView.of(users.findById(principal.id()).orElseThrow(ApiException::unauthorized)); }
    @Transactional public UserView update(UserPrincipal principal, UpdateProfile input) {
        var user = users.lockById(principal.id()).orElseThrow(ApiException::unauthorized);
        if (user.role == AccountRole.MEMBER)
            throw new ApiException(HttpStatus.FORBIDDEN, "CENTER_MANAGED_PROFILE", "등록한 이름은 센터에 문의해 주세요.");
        user.name = input.name().trim();
        return UserView.of(user);
    }
    @Transactional
    public RecoveryView recover(Recovery input) {
        if (!mailEnabled || mailFrom.isBlank()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "MAIL_NOT_CONFIGURED", "계정 찾기 메일 연결을 준비하고 있어요. 잠시 후 다시 이용해 주세요.");
        String address = email(input.email());
        String code = tokens.recoveryCode();
        RecoveryChallenge challenge = null;
        if (input.mode().equals("password")) challenge = recovery.save(new RecoveryChallenge(address, passwords.encode(code)));
        var account = users.findByEmail(address);
        if (account.isPresent()) {
            var message = new SimpleMailMessage(); message.setFrom(mailFrom); message.setTo(address);
            message.setSubject("추억우체국 계정 안내");
            String loginId = account.get().username == null ? account.get().email : account.get().username;
            message.setText(input.mode().equals("password") ? "비밀번호 재설정 인증번호: " + code + "\n10분 안에 앱에 입력해 주세요. 요청하지 않았다면 이 메일을 무시해 주세요." : "추억우체국의 로그인 아이디는 " + loginId + "입니다.");
            try { mail.send(message); }
            catch (MailException e) { throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "MAIL_UNAVAILABLE", "메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요."); }
        }
        return new RecoveryView(challenge == null ? null : challenge.id, "가입된 이메일이라면 안내를 보냈어요. 메일함을 확인해 주세요.");
    }
    @Transactional(noRollbackFor = ApiException.class)
    public void reset(Reset input) {
        checkPassword(input.password());
        var challenge = recovery.lockById(input.challengeId()).orElseThrow(this::invalidCode);
        if (challenge.used || challenge.attempts >= 5 || !challenge.expiresAt.isAfter(Instant.now())) throw invalidCode();
        challenge.attempts++;
        if (!passwords.matches(input.code(), challenge.codeHash)) throw invalidCode();
        var user = users.findByEmail(challenge.email).orElseThrow(this::invalidCode);
        user.passwordHash = passwords.encode(input.password()); challenge.used = true;
        sessions.deleteByUserId(user.id);
    }
    private ApiException invalidCode() { return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CODE", "인증번호가 맞지 않거나 시간이 지났어요. 안내 메일을 다시 요청해 주세요."); }
}
