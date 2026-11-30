package com.memorypostoffice.api;

import java.sql.DriverManager;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class PostcardRemovalMigrationTests {
    @Test void removesExistingPostcardsAndKeepsUserAndActivityData() throws Exception {
        String url = "jdbc:h2:mem:" + UUID.randomUUID() + ";MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1";
        Flyway.configure().dataSource(url, "sa", "").target("4").load().migrate();
        try (var connection = DriverManager.getConnection(url, "sa", "");
             var sql = connection.createStatement()) {
            sql.executeUpdate("""
                INSERT INTO user_accounts (id, name, created_at)
                VALUES ('00000000-0000-0000-0000-000000000001', 'Fixture', CURRENT_TIMESTAMP)
                """);
            sql.executeUpdate("""
                INSERT INTO postcards (id, user_id, title, message, theme, version, created_at, updated_at)
                VALUES (RANDOM_UUID(), '00000000-0000-0000-0000-000000000001', 'Fixture', 'Card', 'walk',
                        0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                """);
            sql.executeUpdate("""
                INSERT INTO activity_attempts (id, user_id, request_id, exercise_id, answer, correct, created_at)
                VALUES (RANDOM_UUID(), '00000000-0000-0000-0000-000000000001', RANDOM_UUID(),
                        'picture-match-v1', 'coral', true, CURRENT_TIMESTAMP)
                """);
            Flyway.configure().dataSource(url, "sa", "").load().migrate();
            try (var tables = connection.getMetaData().getTables(null, "public", "postcards", null)) {
                assertThat(tables.next()).isFalse();
            }
            try (var remaining = sql.executeQuery("SELECT (SELECT COUNT(*) FROM user_accounts), (SELECT COUNT(*) FROM activity_attempts)")) {
                assertThat(remaining.next()).isTrue();
                assertThat(remaining.getInt(1)).isEqualTo(1);
                assertThat(remaining.getInt(2)).isEqualTo(1);
            }
        }
    }
}
