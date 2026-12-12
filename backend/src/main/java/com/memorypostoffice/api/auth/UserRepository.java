package com.memorypostoffice.api.auth;

import java.util.Optional;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<UserAccount, UUID> {
    Optional<UserAccount> findByPhoneAndLoginNameAndRole(String phone, String loginName, AccountRole role);
    List<UserAccount> findByCenterIdAndRoleInOrderByNameAscIdAsc(UUID centerId, Collection<AccountRole> roles);
    Optional<UserAccount> findByEmail(String email);
    Optional<UserAccount> findByUsername(String username);
    Optional<UserAccount> findByKakaoId(long kakaoId);
    List<UserAccount> findByKakaoIdIn(Collection<Long> kakaoIds);
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select u from UserAccount u where u.kakaoId = :kakaoId")
    Optional<UserAccount> lockByKakaoId(@Param("kakaoId") long kakaoId);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select u from UserAccount u where u.id = :id")
    Optional<UserAccount> lockById(@Param("id") UUID id);
}
