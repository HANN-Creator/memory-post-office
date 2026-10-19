package com.memorypostoffice.api.walk;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name = "walk_records")
public class WalkRecord {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false) public UUID userId;
    @Column(nullable = false) public UUID requestId;
    @Column(nullable = false, length = 60) public String courseId;
    @Column(nullable = false) public int durationSeconds;
    @Column(nullable = false, length = 16) public String mode = "DEMO";
    @Column(nullable = false) public Instant createdAt = Instant.now();
    protected WalkRecord() {}
    public WalkRecord(UUID userId, UUID requestId, String courseId, int durationSeconds) { this.userId = userId; this.requestId = requestId; this.courseId = courseId; this.durationSeconds = durationSeconds; }
}
