package com.memorypostoffice.api.auth;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface CenterRepository extends JpaRepository<Center, UUID> {
    List<Center> findAllByOrderByNameAscIdAsc();
}
