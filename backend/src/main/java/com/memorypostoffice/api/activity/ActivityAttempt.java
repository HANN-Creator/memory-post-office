package com.memorypostoffice.api.activity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity @Table(name = "activity_attempts")
public class ActivityAttempt {
    @Id @GeneratedValue(strategy = GenerationType.UUID) public UUID id;
    @Column(nullable = false) public UUID userId;
    @Column(nullable = false) public UUID requestId;
    @Column(nullable = false, length = 60) public String exerciseId;
    @Column(nullable = false, length = 2000) public String answer;
    @Column(nullable = false) public boolean correct;
    @Column(nullable = false) public Instant createdAt = Instant.now();
    protected ActivityAttempt() {}
    public ActivityAttempt(UUID userId, UUID requestId, String exerciseId, String answer, boolean correct) { this.userId = userId; this.requestId = requestId; this.exerciseId = exerciseId; this.answer = answer; this.correct = correct; }
}
