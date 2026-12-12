package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.activity.ExerciseCatalog;
import com.memorypostoffice.api.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import jakarta.persistence.EntityManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class CenterService {
    record CenterView(UUID id, String name) {
        static CenterView of(Center center) { return new CenterView(center.id, center.name); }
    }
    record Person(UUID id, String name, String phone, String username, AccountRole role) {
        static Person of(UserAccount account) {
            return new Person(account.id, account.name, account.phone, account.username, account.role);
        }
    }
    record QuestionStats(String exerciseId, int questionNumber, long correct, long incorrect) {}
    private final CenterRepository centers;
    private final UserRepository users;
    private final AuthService sessions;
    private final PasswordEncoder passwords;
    private final ExerciseCatalog catalog;
    private final QuestionOutcomeRepository outcomes;
    private final EntityManager entities;
    private final String dummyHash;

    CenterService(CenterRepository centers, UserRepository users, AuthService sessions, PasswordEncoder passwords,
                  ExerciseCatalog catalog, QuestionOutcomeRepository outcomes, EntityManager entities, TokenService tokens) {
        this.centers = centers;
        this.users = users;
        this.sessions = sessions;
        this.passwords = passwords;
        this.catalog = catalog;
        this.outcomes = outcomes;
        this.entities = entities;
        this.dummyHash = passwords.encode(tokens.generate());
    }

    @Transactional
    public AuthDtos.SessionView memberLogin(String suppliedName, String suppliedPhone) {
        var account = users.findByPhoneAndLoginNameAndRole(phone(suppliedPhone), loginName(suppliedName), AccountRole.MEMBER)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "MEMBER_NOT_REGISTERED",
                "등록된 이름과 전화번호를 확인해 주세요. 도움이 필요하면 센터에 문의해 주세요."));
        return sessions.issue(account);
    }

    @Transactional
    public AuthDtos.SessionView adminLogin(String suppliedUsername, String password) {
        var account = users.findByUsername(username(suppliedUsername)).filter(user -> user.role.managesCenters());
        boolean validLength = password.getBytes(StandardCharsets.UTF_8).length <= 72;
        if (!validLength || !passwords.matches(password, account.map(user -> user.passwordHash).orElse(dummyHash)) || account.isEmpty())
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "관리자 아이디와 비밀번호를 확인해 주세요.");
        return sessions.issue(account.get());
    }

    @Transactional
    public void bootstrapMaster(String suppliedUsername, String suppliedPassword) {
        if (suppliedUsername.isBlank() && suppliedPassword.isBlank()) return;
        String username = username(suppliedUsername);
        if (!username.matches("[a-z][a-z0-9_]{3,19}"))
            throw new IllegalStateException("CENTER_MASTER_USERNAME must contain 4–20 letters, digits or underscores and begin with a letter");
        var existing = users.findByUsername(username);
        if (existing.isPresent()) {
            if (existing.get().role != AccountRole.MASTER)
                throw new IllegalStateException("CENTER_MASTER_USERNAME is already used by another account");
            return;
        }
        users.saveAndFlush(admin("마스터 관리자", username, suppliedPassword, AccountRole.MASTER, null));
    }

    @Transactional(readOnly = true)
    public List<CenterView> centersFor(UserPrincipal actor) {
        requireManager(actor);
        if (actor.role() == AccountRole.MASTER) return centers.findAllByOrderByNameAscIdAsc().stream().map(CenterView::of).toList();
        return List.of(CenterView.of(center(actor, actor.centerId())));
    }

    @Transactional
    public CenterView createCenter(UserPrincipal actor, String name) {
        requireMaster(actor);
        return CenterView.of(centers.save(new Center(name.strip())));
    }

    @Transactional(readOnly = true)
    public List<Person> people(UserPrincipal actor, UUID centerId) {
        var target = center(actor, centerId);
        var roles = actor.role() == AccountRole.MASTER ? List.of(AccountRole.MEMBER, AccountRole.CENTER_ADMIN) : List.of(AccountRole.MEMBER);
        return users.findByCenterIdAndRoleInOrderByNameAscIdAsc(target.id, roles).stream().map(Person::of).toList();
    }

    @Transactional
    public Person registerMember(UserPrincipal actor, UUID centerId, String name, String suppliedPhone) {
        var target = center(actor, centerId);
        String phone = phone(suppliedPhone);
        String loginName = loginName(name);
        if (users.findByPhoneAndLoginNameAndRole(phone, loginName, AccountRole.MEMBER).isPresent())
            throw new ApiException(HttpStatus.CONFLICT, "MEMBER_ALREADY_REGISTERED", "이미 등록된 이름과 전화번호예요.");
        var user = new UserAccount(name.strip(), null, null, null);
        user.centerId = target.id;
        user.role = AccountRole.MEMBER;
        user.phone = phone;
        user.loginName = loginName;
        return Person.of(users.saveAndFlush(user));
    }

    @Transactional
    public Person createAdmin(UserPrincipal actor, UUID centerId, String name, String suppliedUsername, String password) {
        requireMaster(actor);
        var target = center(actor, centerId);
        String username = username(suppliedUsername);
        if (users.existsByUsername(username))
            throw new ApiException(HttpStatus.CONFLICT, "USERNAME_EXISTS", "이미 사용 중인 관리자 아이디예요.");
        return Person.of(users.saveAndFlush(admin(name.strip(), username, password, AccountRole.CENTER_ADMIN, target.id)));
    }

    @Transactional(readOnly = true)
    public List<QuestionStats> statistics(UserPrincipal actor, UUID centerId, UUID memberId) {
        requireManager(actor);
        if (actor.role() == AccountRole.CENTER_ADMIN) centerId = center(actor, centerId == null ? actor.centerId() : centerId).id;
        else if (centerId != null) center(actor, centerId);
        if (memberId != null) {
            var member = users.findById(memberId).filter(user -> user.role == AccountRole.MEMBER).orElseThrow(ApiException::notFound);
            if (centerId != null && !centerId.equals(member.centerId)) throw ApiException.notFound();
        }
        String query = """
            SELECT q.exerciseId, q.questionNumber,
                   SUM(CASE WHEN q.correct = TRUE THEN 1 ELSE 0 END),
                   SUM(CASE WHEN q.correct = TRUE THEN 0 ELSE 1 END)
              FROM QuestionOutcome q, UserAccount u
             WHERE u.id = q.userId AND u.role = :role
            """
            + (centerId != null ? " AND u.centerId = :center" : "")
            + (memberId != null ? " AND u.id = :member" : "")
            + " GROUP BY q.exerciseId, q.questionNumber ORDER BY q.exerciseId, q.questionNumber";
        var stats = entities.createQuery(query, Object[].class).setParameter("role", AccountRole.MEMBER);
        if (centerId != null) stats.setParameter("center", centerId);
        if (memberId != null) stats.setParameter("member", memberId);
        return stats.getResultList().stream().map(row -> new QuestionStats((String) row[0], (Integer) row[1],
            (Long) row[2], (Long) row[3])).toList();
    }

    @Transactional
    public void recordOutcome(UserPrincipal actor, UUID requestId, String exerciseId, int questionNumber, boolean correct) {
        if (actor.role() != AccountRole.MEMBER) throw forbidden();
        var account = users.lockById(actor.id()).orElseThrow(ApiException::unauthorized);
        if (account.role != AccountRole.MEMBER || account.centerId == null) throw forbidden();
        catalog.grade(exerciseId, "question:" + questionNumber);
        var recorded = outcomes.findByUserIdAndRequestId(actor.id(), requestId);
        if (recorded.isPresent()) {
            var previous = recorded.get();
            if (!previous.exerciseId.equals(exerciseId) || previous.questionNumber != questionNumber || previous.correct != correct)
                throw new ApiException(HttpStatus.CONFLICT, "IDEMPOTENCY_CONFLICT", "같은 요청 번호로 다른 결과를 저장할 수 없어요.");
            return;
        }
        outcomes.save(new QuestionOutcome(actor.id(), requestId, exerciseId, questionNumber, correct));
    }

    private UserAccount admin(String name, String username, String password, AccountRole role, UUID centerId) {
        if (password.length() < 12 || password.getBytes(StandardCharsets.UTF_8).length > 72)
            throw ApiException.badRequest("관리자 비밀번호는 12자 이상, UTF-8 기준 72바이트 이내로 입력해 주세요.");
        var account = new UserAccount(name, username, null, passwords.encode(password));
        account.role = role;
        account.centerId = centerId;
        return account;
    }

    private Center center(UserPrincipal actor, UUID id) {
        requireManager(actor);
        if (id == null || (actor.role() == AccountRole.CENTER_ADMIN && !id.equals(actor.centerId()))) throw ApiException.notFound();
        return centers.findById(id).orElseThrow(ApiException::notFound);
    }

    private static void requireManager(UserPrincipal actor) {
        if (!actor.role().managesCenters()) throw forbidden();
    }

    private static void requireMaster(UserPrincipal actor) {
        if (actor.role() != AccountRole.MASTER) throw forbidden();
    }

    private static ApiException forbidden() {
        return new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "이 작업을 할 권한이 없어요.");
    }

    private static String username(String value) { return value.strip().toLowerCase(Locale.ROOT); }

    private static String loginName(String value) {
        return Normalizer.normalize(value.strip(), Normalizer.Form.NFC).replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }

    private static String phone(String raw) {
        String value = raw.replaceAll("[\\s().-]", "");
        if (value.startsWith("+82")) value = "0" + value.substring(3).replaceFirst("^0", "");
        if (!value.matches("0[0-9]{8,10}")) throw ApiException.badRequest("전화번호를 확인해 주세요. 예: 010-1234-5678");
        return value;
    }
}
