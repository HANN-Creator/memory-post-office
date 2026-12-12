package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.util.UUID;

@Entity @Table(name = "question_outcomes")
class QuestionOutcome {
    @Id @GeneratedValue(strategy = GenerationType.UUID) UUID id;
    @Column(nullable = false) UUID userId;
    @Column(nullable = false) UUID requestId;
    @Column(nullable = false, length = 60) String exerciseId;
    @Column(nullable = false) int questionNumber;
    @Column(nullable = false) boolean correct;

    protected QuestionOutcome() {}

    QuestionOutcome(UUID userId, UUID requestId, String exerciseId, int questionNumber, boolean correct) {
        this.userId = userId;
        this.requestId = requestId;
        this.exerciseId = exerciseId;
        this.questionNumber = questionNumber;
        this.correct = correct;
    }
}
