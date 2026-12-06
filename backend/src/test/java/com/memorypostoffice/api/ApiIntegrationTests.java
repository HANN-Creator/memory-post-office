package com.memorypostoffice.api;

import com.memorypostoffice.api.activity.ActivityAttempt;
import com.memorypostoffice.api.activity.AttemptRepository;
import com.memorypostoffice.api.auth.*;
import com.memorypostoffice.api.membership.PaymentGateway;
import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ApiIntegrationTests {
    @LocalServerPort int port;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    @Autowired AttemptRepository attempts;
    @Autowired SessionRepository sessions;
    @Autowired RecoveryRepository recovery;
    @Autowired PasswordEncoder passwords;
    @Autowired TokenService tokens;
    @MockitoBean PaymentGateway gateway;
    final HttpClient http = HttpClient.newHttpClient();
    record Reply(int status, JsonNode body) {}
    record Account(String token, String email, UUID id) {}
    @BeforeEach void paymentsOff() { reset(gateway); when(gateway.configured()).thenReturn(false); }
    Reply call(String method, String path, Object body, String token) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
        if (token != null) request.header("Authorization", "Bearer " + token);
        request.header("Content-Type", "application/json").method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)));
        var response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
        return new Reply(response.statusCode(), response.body().isBlank() ? mapper.createObjectNode() : mapper.readTree(response.body()));
    }
    Account signup() throws Exception {
        String email = UUID.randomUUID() + "@example.invalid";
        var result = call("POST", "/api/v1/auth/signup", Map.of("name", "테스트 회원", "email", email, "password", "Test-only-Password9"), null);
        assertThat(result.status).isEqualTo(201);
        assertThat(result.body.has("password")).isFalse();
        return new Account(result.body.path("accessToken").asText(), email, UUID.fromString(result.body.path("user").path("id").asText()));
    }
    @Test void authenticationStoresHashesAndRevokesSessions() throws Exception {
        var account = signup();
        var row = users.findById(account.id).orElseThrow();
        assertThat(row.passwordHash).startsWith("$2a$12$");
        assertThat(passwords.matches("Test-only-Password9", row.passwordHash)).isTrue();
        assertThat(sessions.findById(account.token)).isEmpty();
        assertThat(sessions.findById(tokens.hash(account.token))).isPresent();
        assertThat(call("GET", "/api/v1/me", null, null).status).isEqualTo(401);
        assertThat(call("GET", "/api/v1/me", null, account.token).body.path("email").asText()).isEqualTo(account.email);
        assertThat(call("POST", "/api/v1/auth/login", Map.of("identifier", account.email, "password", "Wrong-Password9"), null).status).isEqualTo(401);
        var login = call("POST", "/api/v1/auth/login", Map.of("identifier", account.email.toUpperCase(Locale.ROOT), "password", "Test-only-Password9"), null);
        assertThat(login.status).isEqualTo(200);
        assertThat(call("POST", "/api/v1/auth/signup", Map.of("name", "중복", "email", account.email, "password", "Test-only-Password9"), null).status).isEqualTo(409);
        assertThat(call("POST", "/api/v1/auth/logout", null, account.token).status).isEqualTo(204);
        assertThat(call("GET", "/api/v1/me", null, account.token).status).isEqualTo(401);
        String fresh = login.body.path("accessToken").asText();
        var session = sessions.findById(tokens.hash(fresh)).orElseThrow(); session.expiresAt = Instant.now().minusSeconds(1); sessions.save(session);
        assertThat(call("GET", "/api/v1/me", null, fresh).status).isEqualTo(401);
        assertThat(call("GET", "/api/v1/me", null, "not-a-token").status).isEqualTo(401);
    }
    @Test void usernamesSupportCaseInsensitiveLoginAndRejectDuplicates() throws Exception {
        String username = "member_" + UUID.randomUUID().toString().substring(0, 8);
        String email = UUID.randomUUID() + "@example.invalid";
        var created = call("POST", "/api/v1/auth/signup", Map.of("name", "아이디 사용자", "username", username.toUpperCase(Locale.ROOT), "email", email, "password", "Test-only-Password9"), null);
        assertThat(created.status).isEqualTo(201);
        assertThat(created.body.path("user").path("username").asText()).isEqualTo(username);
        assertThat(call("POST", "/api/v1/auth/login", Map.of("identifier", username.toUpperCase(Locale.ROOT), "password", "Test-only-Password9"), null).status).isEqualTo(200);
        assertThat(call("POST", "/api/v1/auth/login", Map.of("identifier", username, "password", "Wrong-Password9"), null).status).isEqualTo(401);
        assertThat(call("POST", "/api/v1/auth/signup", Map.of("name", "중복 아이디", "username", username, "email", UUID.randomUUID() + "@example.invalid", "password", "Test-only-Password9"), null).status).isEqualTo(409);
        assertThat(call("POST", "/api/v1/auth/signup", Map.of("name", "잘못된 아이디", "username", "ab", "email", UUID.randomUUID() + "@example.invalid", "password", "Test-only-Password9"), null).status).isEqualTo(400);
    }
    @Test void validationAndCorsRejectInvalidInput() throws Exception {
        assertThat(call("GET", "/actuator/health", null, null).status).isEqualTo(200);
        assertThat(call("POST", "/api/v1/auth/signup", Map.of("name", " ", "email", "bad", "password", "a"), null).status).isEqualTo(400);
        assertThat(call("GET", "/api/v1/walk-courses?minutes=31", null, null).status).isEqualTo(400);
        assertThat(call("GET", "/api/v1/walk-courses?visits=unknown", null, null).status).isEqualTo(400);
        assertThat(call("GET", "/api/v1/activities", null, null).body.size()).isEqualTo(6);
        assertThat(call("GET", "/api/v1/walk-courses?minutes=30", null, null).body.path("courses").size()).isEqualTo(4);
        assertThat(call("GET", "/api/v1/walk-courses?visits=postoffice&avoids=crowded", null, null).body.path("courses").size()).isZero();
        var preflight = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/me")).header("Origin", "http://localhost:8082").header("Access-Control-Request-Method", "GET").method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
        assertThat(http.send(preflight, HttpResponse.BodyHandlers.ofString()).headers().firstValue("Access-Control-Allow-Origin")).contains("http://localhost:8082");
        var bad = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1/me")).header("Origin", "https://untrusted.example").header("Access-Control-Request-Method", "GET").method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
        assertThat(http.send(bad, HttpResponse.BodyHandlers.ofString()).statusCode()).isEqualTo(403);
    }
    @Test void activitiesGradeOnServerAndDeduplicateConcurrentRetries() throws Exception {
        var owner = signup(); var other = signup();
        var wrong = call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "picture-match-v1", "answer", "blue", "correct", true), owner.token);
        assertThat(wrong.status).isEqualTo(201); assertThat(wrong.body.path("correct").asBoolean()).isFalse();
        var payload = Map.of("requestId", UUID.randomUUID(), "exerciseId", "picture-match-v1", "answer", "coral");
        try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
            var first = executor.submit(() -> call("POST", "/api/v1/activity-attempts", payload, owner.token));
            var second = executor.submit(() -> call("POST", "/api/v1/activity-attempts", payload, owner.token));
            var one = first.get(); var two = second.get();
            assertThat(one.status).isEqualTo(201); assertThat(two.status).isEqualTo(201);
            assertThat(one.body.path("id").asText()).isEqualTo(two.body.path("id").asText());
        }
        assertThat(call("GET", "/api/v1/activity-attempts", null, owner.token).body.path("items").size()).isEqualTo(2);
        assertThat(call("GET", "/api/v1/activity-attempts", null, other.token).body.path("items").size()).isZero();
        assertThat(call("GET", "/api/v1/me/summary", null, owner.token).body.path("completedActivities").asInt()).isEqualTo(1);
    }
    @Test void historyIncludesAttemptsFromRetiredActivities() throws Exception {
        var account = signup();
        attempts.save(new ActivityAttempt(account.id, UUID.randomUUID(), "finger-exercise-step1", "completed", true));
        var history = call("GET", "/api/v1/activity-attempts?size=50", null, account.token);
        assertThat(history.status).isEqualTo(200);
        var record = history.body.path("items").get(0);
        assertThat(record.path("exerciseId").asText()).isEqualTo("finger-exercise-step1");
        assertThat(record.path("correct").asBoolean()).isTrue();
        assertThat(record.path("createdAt").asText()).isNotBlank();
    }
    @Test void memoryPracticeKeepsTheCompletionTimeAndSurvivesSessionChanges() throws Exception {
        var owner = signup();
        var id = UUID.randomUUID();
        var completedAt = Instant.now().minusSeconds(120).truncatedTo(java.time.temporal.ChronoUnit.SECONDS);
        var payload = Map.of("requestId", id, "exerciseId", "daily-memory", "answer", "practice:2", "completedAt", completedAt.toString());
        var saved = call("POST", "/api/v1/activity-attempts", payload, owner.token);
        assertThat(saved.status).isEqualTo(201);
        assertThat(saved.body.path("createdAt").asText()).isEqualTo(completedAt.toString());
        assertThat(call("POST", "/api/v1/activity-attempts", payload, owner.token).body.path("id").asText())
                .isEqualTo(saved.body.path("id").asText());
        var login = call("POST", "/api/v1/auth/login", Map.of("identifier", owner.email, "password", "Test-only-Password9"), null);
        var history = call("GET", "/api/v1/activity-attempts", null, login.body.path("accessToken").asText());
        assertThat(history.body.path("items").size()).isEqualTo(1);
        assertThat(history.body.path("items").get(0).path("answer").asText()).isEqualTo("practice:2");
    }
    @Test void chosenDifficultyQuestionSavesWithoutPretendingEarlierQuestionsWereSolved() throws Exception {
        var owner = signup();
        var payload = Map.of("requestId", UUID.randomUUID(), "exerciseId", "daily-memory", "answer", "question:36");
        assertThat(call("POST", "/api/v1/activity-attempts", payload, owner.token).status).isEqualTo(201);
        var history = call("GET", "/api/v1/activity-attempts", null, owner.token);
        assertThat(history.body.path("items").get(0).path("answer").asText()).isEqualTo("question:36");
    }
    @Test void latestActivitiesAreGroupedByDomainAndOwnedByUser() throws Exception {
        var owner = signup(); var other = signup();
        String path = "/api/v1/activity-attempts/latest-by-activity";
        assertThat(call("GET", path, null, owner.token).body.size()).isZero();
        assertThat(call("GET", path, null, null).status).isEqualTo(401);
        call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "rps-color-worksheet-5", "answer", "rock,paper,scissors"), owner.token);
        call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "worksheet-language-13", "answer", "practice:2"), owner.token);
        call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "word-chain-apple-v1", "answer", "snack"), owner.token);
        for (var retiredId : List.of("worksheet-language-41", "worksheet-language-61", "worksheet-language-72")) {
            attempts.save(new ActivityAttempt(owner.id, UUID.randomUUID(), retiredId, "practice:2", true));
        }
        call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "picture-match-v1", "answer", "coral"), owner.token);
        var latest = call("GET", path, null, owner.token);
        assertThat(latest.status).isEqualTo(200);
        assertThat(latest.body.path("attention").path("exerciseId").asText()).isEqualTo("picture-match-v1");
        assertThat(latest.body.path("attention").has("answer")).isFalse();
        assertThat(latest.body.path("language").path("exerciseId").asText()).isEqualTo("worksheet-language-13");
        assertThat(latest.body.has("memory")).isFalse();
        assertThat(call("GET", path, null, other.token).body.size()).isZero();
    }
    @Test void removedFingerExercisesCannotBeSubmitted() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "finger-exercise-step1", "answer", "completed"), owner.token).status).isEqualTo(400);
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "finger-exercise-step2", "answer", "completed"), owner.token).status).isEqualTo(400);
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.has("attention")).isFalse();
    }
    @Test void shapeConnectionExerciseSavesAnUnscoredSpatialRecord() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "shape-connect-worksheet-3", "answer", "unfinished"), owner.token).status).isEqualTo(400);
        var saved = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "shape-connect-worksheet-3", "answer", "completed"), owner.token);
        assertThat(saved.status).isEqualTo(201);
        assertThat(saved.body.path("scored").asBoolean()).isFalse();
        assertThat(saved.body.path("title").asText()).isEqualTo("같은 모양 연결하기 · 3번");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("spatial").path("exerciseId").asText()).isEqualTo("shape-connect-worksheet-3");
    }
    @Test void flowerShadowWorksheetGradesFiveChoicesAndAppearsAsRecentSpatialActivity() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "flower-shadow-worksheet-4", "answer", "1,2"), owner.token).status).isEqualTo(400);
        var incorrect = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "flower-shadow-worksheet-4", "answer", "1,1,1,1,1"), owner.token);
        assertThat(incorrect.status).isEqualTo(201);
        assertThat(incorrect.body.path("correct").asBoolean()).isFalse();
        assertThat(incorrect.body.path("scored").asBoolean()).isTrue();
        var correct = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "flower-shadow-worksheet-4", "answer", "1,2,4,1,4"), owner.token);
        assertThat(correct.status).isEqualTo(201);
        assertThat(correct.body.path("correct").asBoolean()).isTrue();
        assertThat(correct.body.path("title").asText()).isEqualTo("같은 그림의 그림자 찾기 · 4번");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("spatial").path("exerciseId").asText()).isEqualTo("flower-shadow-worksheet-4");
    }
    @Test void rpsColoringWorksheetGradesLosingHandsAndAppearsAsRecentAttentionActivity() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "rps-color-worksheet-5", "answer", "rock,paper"), owner.token).status).isEqualTo(400);
        var incorrect = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "rps-color-worksheet-5", "answer", "paper,paper,rock"), owner.token);
        assertThat(incorrect.status).isEqualTo(201);
        assertThat(incorrect.body.path("correct").asBoolean()).isFalse();
        assertThat(incorrect.body.path("scored").asBoolean()).isTrue();
        var correct = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "rps-color-worksheet-5", "answer", "rock,paper,scissors"), owner.token);
        assertThat(correct.status).isEqualTo(201);
        assertThat(correct.body.path("correct").asBoolean()).isTrue();
        assertThat(correct.body.path("title").asText()).isEqualTo("가위바위보 색칠하기 · 5번");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("attention").path("exerciseId").asText()).isEqualTo("rps-color-worksheet-5");
    }
    @Test void gostopWorksheetGradesScoreAndAppearsAsRecentAttentionActivity() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "gostop-score-worksheet-6", "answer", "10"), owner.token).status).isEqualTo(400);
        var incorrect = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "gostop-score-worksheet-6", "answer", "20"), owner.token);
        assertThat(incorrect.status).isEqualTo(201);
        assertThat(incorrect.body.path("correct").asBoolean()).isFalse();
        assertThat(incorrect.body.path("scored").asBoolean()).isTrue();
        var correct = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "gostop-score-worksheet-6", "answer", "21"), owner.token);
        assertThat(correct.status).isEqualTo(201);
        assertThat(correct.body.path("correct").asBoolean()).isTrue();
        assertThat(correct.body.path("title").asText()).isEqualTo("고스톱 점수 계산하기 · 6번");
        assertThat(correct.body.path("feedback").asText()).contains("오광 15점", "21점");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("attention").path("exerciseId").asText()).isEqualTo("gostop-score-worksheet-6");
    }
    @Test void oldGostopRecordsStillCountAsCompleted() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        UUID requestId = UUID.randomUUID();
        var saved = attempts.save(new ActivityAttempt(owner.id, requestId, "gostop-score-worksheet-6", "10", true));
        var history = call("GET", path, null, owner.token);
        var record = history.body.path("items").get(0);
        assertThat(record.path("correct").asBoolean()).isTrue();
        assertThat(record.path("title").asText()).isEqualTo("고스톱 점수 계산하기 · 6번");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("attention").path("exerciseId").asText()).isEqualTo("gostop-score-worksheet-6");
        var replay = call("POST", path, Map.of("requestId", requestId, "exerciseId", "gostop-score-worksheet-6", "answer", "10"), owner.token);
        assertThat(replay.status).isEqualTo(201);
        assertThat(replay.body.path("id").asText()).isEqualTo(saved.id.toString());
        assertThat(replay.body.path("correct").asBoolean()).isTrue();
    }
    @Test void importedWorksheetSavesAsAnUnscoredActivityInItsDomain() throws Exception {
        var owner = signup();
        String path = "/api/v1/activity-attempts";
        var saved = call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "worksheet-spatial-8", "answer", "marked-on-worksheet"), owner.token);
        assertThat(saved.status).isEqualTo(201);
        assertThat(saved.body.path("correct").asBoolean()).isTrue();
        assertThat(saved.body.path("scored").asBoolean()).isFalse();
        assertThat(saved.body.path("title").asText()).isEqualTo("학습지 활동 · 8번");
        var recent = call("GET", path + "/latest-by-activity", null, owner.token);
        assertThat(recent.body.path("spatial").path("exerciseId").asText()).isEqualTo("worksheet-spatial-8");
        assertThat(call("POST", path, Map.of("requestId", UUID.randomUUID(), "exerciseId", "worksheet-spatial-9", "answer", "x"), owner.token).status).isEqualTo(400);
    }
    @Test void remainingActivitiesValidateAndGradeEachKindAndKeepReflectionsPrivate() throws Exception {
        var owner = signup(); var other = signup();
        var catalog = call("GET", "/api/v1/activities/exercises", null, null);
        assertThat(catalog.status).isEqualTo(200); assertThat(catalog.body.size()).isEqualTo(10);
        for (var question : catalog.body) {
            assertThat(question.has("answer")).isFalse();
            assertThat(question.path("id").asText()).doesNotStartWith("word-chain-");
        }
        for (var entry : Map.of("word-chain-apple-v1", "snack", "memory-bag-v1", "umbrella", "shape-triangle-v1", "triangle", "sequence-hands-v1", "wet,soap,rinse,dry").entrySet()) {
            var reply = call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", entry.getKey(), "answer", entry.getValue()), owner.token);
            assertThat(reply.status).isEqualTo(201); assertThat(reply.body.path("correct").asBoolean()).isTrue(); assertThat(reply.body.path("scored").asBoolean()).isTrue();
        }
        var wrong = call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "word-chain-apple-v1", "answer", "tree", "correct", true), owner.token);
        assertThat(wrong.body.path("correct").asBoolean()).isFalse();
        for (var answer : List.of("wet,soap,soap,dry", "wet,soap", "wet,soap,rinse,unknown")) assertThat(call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "sequence-hands-v1", "answer", answer), owner.token).status).isEqualTo(400);
        assertThat(call("POST", "/api/v1/activity-attempts", Map.of("requestId", UUID.randomUUID(), "exerciseId", "unknown", "answer", "a"), owner.token).status).isEqualTo(400);
        String story = "어릴 적 동네 골목에는 작은 우체국이 있었어요. " .repeat(5);
        var payload = Map.of("requestId", UUID.randomUUID(), "exerciseId", "reminiscence-town-v1", "answer", story);
        var reflection = call("POST", "/api/v1/activity-attempts", payload, owner.token);
        assertThat(reflection.status).isEqualTo(201); assertThat(reflection.body.path("scored").asBoolean()).isFalse(); assertThat(reflection.body.path("answer").asText()).isEqualTo(story);
        assertThat(call("POST", "/api/v1/activity-attempts", payload, owner.token).body.path("id").asText()).isEqualTo(reflection.body.path("id").asText());
        assertThat(call("GET", "/api/v1/activity-attempts", null, other.token).body.path("items").size()).isZero();
    }
    @Test void profileEditsAndPaymentHistoryAreOwned() throws Exception {
        var owner = signup(); var other = signup();
        assertThat(call("PUT", "/api/v1/me", Map.of("name", "  새 이름  ", "id", other.id), owner.token).body.path("name").asText()).isEqualTo("새 이름");
        assertThat(call("GET", "/api/v1/me", null, other.token).body.path("name").asText()).isEqualTo("테스트 회원");
        assertThat(call("PUT", "/api/v1/me", Map.of("name", "  "), owner.token).status).isEqualTo(400);
        when(gateway.configured()).thenReturn(true);
        var order = call("POST", "/api/v1/payments/orders", Map.of("requestId", UUID.randomUUID(), "planId", "monthly"), owner.token);
        assertThat(order.status).isEqualTo(201); assertThat(order.body.path("createdAt").asText()).isNotBlank();
        assertThat(call("GET", "/api/v1/payments/orders", null, owner.token).body.path("items").size()).isEqualTo(1);
        assertThat(call("GET", "/api/v1/payments/orders", null, other.token).body.path("items").size()).isZero();
    }
    @Test void walkRecordsAreOwnedIdempotentAndAlwaysDemo() throws Exception {
        var owner = signup(); var other = signup();
        var request = Map.of("requestId", UUID.randomUUID(), "courseId", "park", "durationSeconds", 37, "mode", "GPS", "userId", other.id);
        var created = call("POST", "/api/v1/walk-records", request, owner.token);
        assertThat(created.status).isEqualTo(201); assertThat(created.body.path("mode").asText()).isEqualTo("DEMO");
        assertThat(call("POST", "/api/v1/walk-records", request, owner.token).body.path("id").asText()).isEqualTo(created.body.path("id").asText());
        assertThat(call("GET", "/api/v1/walk-records", null, other.token).body.path("items").size()).isZero();
        assertThat(call("POST", "/api/v1/walk-records", Map.of("requestId", UUID.randomUUID(), "courseId", "park", "durationSeconds", -1), owner.token).status).isEqualTo(400);
    }
    @Test void postcardsAreNoLongerAvailable() throws Exception {
        var owner = signup();
        assertThat(call("GET", "/api/v1/postcards", null, owner.token).status).isBetween(400, 499);
        assertThat(call("POST", "/api/v1/postcards",
            Map.of("title", "테스트 엽서", "message", "테스트 산책 이야기", "theme", "walk"), owner.token).status).isBetween(400, 499);
        var summary = call("GET", "/api/v1/me/summary", null, owner.token);
        assertThat(summary.status).isEqualTo(200);
        assertThat(summary.body.has("postcards")).isFalse();
    }
    @Test void recoveryCodesAreSingleUseAndBoundedAndRevokeLogin() throws Exception {
        var account = signup();
        assertThat(call("POST", "/api/v1/auth/recovery", Map.of("mode", "password", "email", account.email), null).status).isEqualTo(503);
        var challenge = recovery.save(new RecoveryChallenge(account.email, passwords.encode("314159")));
        for (int i = 0; i < 5; i++) assertThat(call("POST", "/api/v1/auth/password/reset", Map.of("challengeId", challenge.id, "code", "000000", "password", "Changed-Password9"), null).status).isEqualTo(400);
        assertThat(recovery.findById(challenge.id).orElseThrow().attempts).isEqualTo(5);
        assertThat(call("POST", "/api/v1/auth/password/reset", Map.of("challengeId", challenge.id, "code", "314159", "password", "Changed-Password9"), null).status).isEqualTo(400);
        var fresh = recovery.save(new RecoveryChallenge(account.email, passwords.encode("271828")));
        var input = Map.of("challengeId", fresh.id, "code", "271828", "password", "Changed-Password9");
        assertThat(call("POST", "/api/v1/auth/password/reset", input, null).status).isEqualTo(200);
        assertThat(call("POST", "/api/v1/auth/password/reset", input, null).status).isEqualTo(400);
        assertThat(call("GET", "/api/v1/me", null, account.token).status).isEqualTo(401);
        assertThat(call("POST", "/api/v1/auth/login", Map.of("identifier", account.email, "password", "Changed-Password9"), null).status).isEqualTo(200);
    }
    @Test void paymentsStayDisabledWithoutConfiguration() throws Exception {
        var account = signup();
        assertThat(call("GET", "/api/v1/membership/plans", null, null).body.get(0).path("checkoutEnabled").asBoolean()).isFalse();
        assertThat(call("POST", "/api/v1/payments/orders", Map.of("requestId", UUID.randomUUID(), "planId", "monthly"), account.token).status).isEqualTo(503);
        verify(gateway, never()).confirm(anyString(), anyString(), anyInt());
    }
    @Test void paymentsVerifyAmountOwnershipProviderAndPreventDoubleEntitlement() throws Exception {
        when(gateway.configured()).thenReturn(true);
        var owner = signup(); var other = signup();
        var orderRequest = Map.of("requestId", UUID.randomUUID(), "planId", "monthly", "amount", 1);
        var order = call("POST", "/api/v1/payments/orders", orderRequest, owner.token);
        assertThat(order.status).isEqualTo(201); assertThat(order.body.path("amount").asInt()).isEqualTo(9900);
        String id = order.body.path("id").asText();
        assertThat(call("POST", "/api/v1/payments/orders", orderRequest, owner.token).body.path("id").asText()).isEqualTo(id);
        assertThat(call("GET", "/api/v1/payments/orders/" + id, null, other.token).status).isEqualTo(404);
        var confirm = Map.of("orderId", id, "paymentKey", "fixture-payment", "amount", 9900);
        assertThat(call("POST", "/api/v1/payments/confirm", confirm, other.token).status).isEqualTo(404);
        assertThat(call("POST", "/api/v1/payments/confirm", Map.of("orderId", id, "paymentKey", "fixture-payment", "amount", 1), owner.token).status).isEqualTo(400);
        verify(gateway, never()).confirm(anyString(), anyString(), anyInt());
        when(gateway.confirm(id, "fixture-payment", 9900)).thenReturn(new PaymentGateway.Confirmation(id, "fixture-payment", 1, "KRW", "DONE"));
        assertThat(call("POST", "/api/v1/payments/confirm", confirm, owner.token).status).isEqualTo(502);
        assertThat(call("GET", "/api/v1/membership", null, owner.token).body.path("active").asBoolean()).isFalse();
        when(gateway.confirm(id, "fixture-payment", 9900)).thenReturn(new PaymentGateway.Confirmation(id, "fixture-payment", 9900, "KRW", "DONE"));
        assertThat(call("POST", "/api/v1/payments/confirm", confirm, owner.token).body.path("status").asText()).isEqualTo("PAID");
        var until = call("GET", "/api/v1/membership", null, owner.token).body.path("validUntil").asText();
        assertThat(call("POST", "/api/v1/payments/confirm", confirm, owner.token).status).isEqualTo(200);
        assertThat(call("GET", "/api/v1/membership", null, owner.token).body.path("validUntil").asText()).isEqualTo(until);
        verify(gateway, times(2)).confirm(id, "fixture-payment", 9900);
    }
}
