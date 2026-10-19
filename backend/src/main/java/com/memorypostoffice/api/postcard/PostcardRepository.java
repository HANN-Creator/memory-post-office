package com.memorypostoffice.api.postcard;
import java.util.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PostcardRepository extends JpaRepository<Postcard, UUID> {
    Optional<Postcard> findByIdAndUserId(UUID id, UUID userId);
    Page<Postcard> findByUserId(UUID userId, Pageable pageable);
    long countByUserId(UUID userId);
}
