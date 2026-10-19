package com.memorypostoffice.api.postcard;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name = "postcards")
public class Postcard {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false) public UUID userId;
    @Column(nullable = false, length = 80) public String title;
    @Column(nullable = false, length = 2000) public String message;
    @Column(nullable = false, length = 30) public String theme;
    @Version public long version;
    @Column(nullable = false) public Instant createdAt = Instant.now();
    @Column(nullable = false) public Instant updatedAt = Instant.now();
    protected Postcard() {}
    public Postcard(UUID userId, String title, String message, String theme) { this.userId = userId; this.title = title; this.message = message; this.theme = theme; }
}
