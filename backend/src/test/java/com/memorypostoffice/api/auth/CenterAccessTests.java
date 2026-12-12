package com.memorypostoffice.api.auth;

import java.net.URI;
import java.net.http.*;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "app.legacy-auth-enabled=false",
    "app.center-master-username=qa_master",
    "app.center-master-password=qa-test-master-only-123",
    "spring.flyway.schemas=memory_post_office",
    "spring.jpa.properties.hibernate.default_schema=memory_post_office"
})
class CenterAccessTests {
    @LocalServerPort int port;
    @Autowired ObjectMapper json;
    private final HttpClient http = HttpClient.newHttpClient();

    @Test void centersOnlySeeTheirRegisteredMembersAndQuestionResults() throws Exception {
        var firstPerson = Map.of("name", "테스트 이용자", "phone", "010-1111-2222");
        var secondPerson = Map.of("name", "다른 센터 이용자", "phone", "010-3333-4444");
        assertThat(call("POST", "/auth/member", firstPerson, null).statusCode()).isEqualTo(401);
        assertThat(call("POST", "/auth/kakao/start", Map.of("client","app","verifierHash","ab".repeat(32)), null).statusCode()).isEqualTo(401);

        String master = adminLogin("qa_master", "qa-test-master-only-123", "MASTER");
        String first = id(created("/centers", Map.of("name","샘플 A 센터"), master));
        String second = id(created("/centers", Map.of("name","샘플 B 센터"), master));
        var admin = Map.of("name", "센터 관리자", "username", "qa_center_a", "password", "qa-test-center-only-123");
        created("/centers/" + first + "/admins", admin, master);
        String manager = adminLogin("qa_center_a","qa-test-center-only-123","CENTER_ADMIN");

        assertThat(body(call("GET", "/centers", null, manager)).size()).isEqualTo(1);
        assertThat(body(call("GET", "/centers", null, master)).size()).isEqualTo(2);
        assertThat(call("POST", "/centers", Map.of("name","권한 밖"), manager).statusCode()).isEqualTo(403);
        assertThat(call("POST", "/centers/" + first + "/admins", admin, manager).statusCode()).isEqualTo(403);
        assertThat(call("POST", "/centers/" + second + "/members", secondPerson, manager).statusCode()).isEqualTo(404);
        String personId = id(created("/centers/" + first + "/members", firstPerson, manager));
        String outsideId = id(created("/centers/" + second + "/members", secondPerson, master));
        assertThat(call("POST", "/centers/" + first + "/members", firstPerson, master).statusCode()).isEqualTo(409);
        assertThat(call("POST", "/auth/member", Map.of("name","등록되지 않은 이름","phone","01011112222"), null).statusCode()).isEqualTo(401);
        var phoneLogin = call("POST", "/auth/member", Map.of("name"," 테스트 이용자 ", "phone","+82 10 1111 2222"), null);
        assertThat(phoneLogin.statusCode()).isEqualTo(200);
        assertThat(body(phoneLogin).path("user").path("role").asString()).isEqualTo("MEMBER");
        String member = body(phoneLogin).path("accessToken").asString();
        String other = body(call("POST", "/auth/member", secondPerson, null)).path("accessToken").asString();
        assertThat(call("GET", "/centers", null, member).statusCode()).isEqualTo(403);
        assertThat(call("PUT", "/me", Map.of("name","다른 이름"), member).statusCode()).isEqualTo(403);

        var visiblePeople = body(call("GET", "/centers/" + first + "/people", null, manager));
        assertThat(visiblePeople.size()).isEqualTo(1);
        assertThat(id(visiblePeople.get(0))).isEqualTo(personId);
        assertThat(call("GET", "/centers/" + second + "/people", null, manager).statusCode()).isEqualTo(404);
        assertThat(call("GET", "/centers/statistics?centerId=" + second + "&memberId=" + outsideId, null, manager).statusCode()).isEqualTo(404);
        assertThat(call("GET", "/centers/statistics?memberId=" + outsideId, null, manager).statusCode()).isEqualTo(404);

        var wrong = outcome("worksheet-attention-17", 2, false);
        assertThat(call("POST", "/question-outcomes", wrong, member).statusCode()).isEqualTo(204);
        assertThat(call("POST", "/question-outcomes", wrong, member).statusCode()).isEqualTo(204);
        var conflict = new java.util.HashMap<>(wrong);
        conflict.put("correct", true);
        assertThat(call("POST", "/question-outcomes", conflict, member).statusCode()).isEqualTo(409);
        assertThat(call("POST", "/question-outcomes", outcome("worksheet-attention-17", 2, true), other).statusCode()).isEqualTo(204);
        assertThat(call("POST", "/question-outcomes", outcome("daily-memory", 3, true), other).statusCode()).isEqualTo(204);
        assertThat(call("POST", "/question-outcomes", outcome("not-a-worksheet", 3, true), other).statusCode()).isEqualTo(400);
        assertThat(call("POST", "/question-outcomes", outcome("daily-memory", 3, true), manager).statusCode()).isEqualTo(403);

        var centerStats = body(call("GET", "/centers/statistics", null, manager));
        assertThat(centerStats.size()).isEqualTo(1);
        assertThat(centerStats.get(0).path("questionNumber").asInt()).isEqualTo(2);
        assertThat(centerStats.get(0).path("incorrect").asLong()).isEqualTo(1);
        assertThat(centerStats.get(0).path("correct").asLong()).isZero();
        var userStats = body(call("GET", "/centers/statistics?memberId=" + personId, null, manager));
        assertThat(userStats).isEqualTo(centerStats);
        var all = body(call("GET", "/centers/statistics", null, master));
        assertThat(all.size()).isEqualTo(2);
        var arithmetic = all.get(1);
        assertThat(arithmetic.path("incorrect").asLong()).isEqualTo(1);
        assertThat(arithmetic.path("correct").asLong()).isEqualTo(1);
    }

    private Map<String, Object> outcome(String id, int number, boolean correct) {
        return Map.of("requestId", UUID.randomUUID(), "exerciseId", id, "questionNumber", number, "correct", correct);
    }

    private String adminLogin(String username, String password, String role) throws Exception {
        var login = call("POST", "/auth/admin", Map.of("username",username,"password",password), null);
        assertThat(login.statusCode()).isEqualTo(200);
        assertThat(body(login).path("user").path("role").asString()).isEqualTo(role);
        return body(login).path("accessToken").asString();
    }

    private JsonNode created(String path, Object payload, String session) throws Exception {
        var result = call("POST", path, payload, session);
        assertThat(result.statusCode()).isEqualTo(201);
        return body(result);
    }

    private static String id(JsonNode view) { return view.path("id").asString(); }
    private JsonNode body(HttpResponse<String> response) { return json.readTree(response.body()); }

    private HttpResponse<String> call(String method, String path, Object payload, String token) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/v1" + path))
            .header("Content-Type", "application/json");
        if (token != null) request.header("Authorization", "Bearer " + token);
        var body = payload == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(payload));
        return http.send(request.method(method, body).build(), HttpResponse.BodyHandlers.ofString());
    }
}
