package com.memorypostoffice.api.auth;

import jakarta.persistence.*;
import java.util.UUID;

@Entity @Table(name = "centers")
class Center {
    @Id @GeneratedValue(strategy = GenerationType.UUID) UUID id;
    @Column(nullable = false, length = 80) String name;

    protected Center() {}

    Center(String name) { this.name = name; }
}
