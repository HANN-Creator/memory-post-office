package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class KakaoFamilyService {
    record Recipient(UUID id, String name) {}
    record Settings(boolean available, boolean receiving, boolean canSend, Recipient recipient) {}

    private final UserRepository users;
    private final KakaoLoginGateway kakao;
    private final KakaoFamilyCredentials vault;
    private final FamilyShareImages images;
    private final String clientId;
    private final String secret;
    private final URI messageUrl;

    KakaoFamilyService(UserRepository users, KakaoLoginGateway kakao, KakaoFamilyCredentials vault, FamilyShareImages images,
        @Value("${app.kakao.rest-api-key:}") String clientId, @Value("${app.kakao.client-secret:}") String secret,
        @Value("${app.kakao.message-web-url:}") String messageUrl,
        @Value("${app.kakao.web-return-url:http://localhost:8082/}") String webReturn) {
        this.users = users;
        this.kakao = kakao;
        this.vault = vault;
        this.images = images;
        this.clientId = clientId.trim();
        this.secret = secret.trim();
        this.messageUrl = URI.create(messageUrl.isBlank() ? webReturn.trim() : messageUrl.trim());
    }

    @Transactional(readOnly = true)
    public Settings settings(UUID owner) {
        return view(users.findById(owner).orElseThrow(ApiException::unauthorized));
    }

    @Transactional(readOnly = true)
    public void checkAvailable(UUID owner) {
        requireAvailable(users.findById(owner).orElseThrow(ApiException::unauthorized));
    }

    @Transactional(noRollbackFor = ApiException.class)
    public Settings applyConsent(UUID owner, long kakaoId, KakaoLoginAttempt.FamilyPurpose purpose, String credentials) {
        var user = locked(owner);
        if (!Objects.equals(user.kakaoId, kakaoId)) {
            throw new ApiException(HttpStatus.CONFLICT, "KAKAO_FAMILY_WRONG_ACCOUNT", "뇌춘시대에 로그인한 카카오 계정으로 동의해 주세요.");
        }
        user.kakaoFamilyReceiving = true;
        if (purpose == KakaoLoginAttempt.FamilyPurpose.send) user.kakaoFamilyCredentials = credentials;
        return view(user);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public List<Recipient> friends(UUID owner) {
        var user = locked(owner);
        var friends = withAccess(user, token -> kakao.friends(token));
        var localUsers = users.findByKakaoIdIn(friends.stream().map(KakaoLoginGateway.Friend::id).toList()).stream()
            .collect(Collectors.toMap(account -> account.kakaoId, Function.identity()));
        return friends.stream().filter(friend -> localUsers.containsKey(friend.id()))
            .filter(friend -> !owner.equals(localUsers.get(friend.id()).id))
            .map(friend -> {
                var account = localUsers.get(friend.id());
                return new Recipient(account.id, recipientName(friend, account));
            }).distinct().toList();
    }

    @Transactional(noRollbackFor = ApiException.class)
    public Settings select(UUID owner, UUID recipient) {
        var user = locked(owner);
        var account = recipientAccount(user, recipient);
        var friend = withAccess(user, token -> findFriend(account, token));
        user.kakaoFamilyRecipientId = recipient;
        user.kakaoFamilyRecipientName = recipientName(friend, account);
        return view(user);
    }

    @Transactional
    public Settings removeRecipient(UUID owner) {
        var user = locked(owner);
        user.kakaoFamilyRecipientId = null;
        user.kakaoFamilyRecipientName = null;
        return view(user);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public void send(UUID owner, UUID recipient, UUID requestId, String title, UUID imageId, Integer questionNumber) {
        var user = locked(owner);
        if (requestId.equals(user.kakaoFamilyLastMessageId)) {
            if (user.kakaoFamilyLastMessageSent) return;
            throw KakaoLoginGateway.sendUnknown();
        }
        if (!recipient.equals(user.kakaoFamilyRecipientId)) {
            throw new ApiException(HttpStatus.CONFLICT, "KAKAO_FAMILY_RECIPIENT_CHANGED", "받을 가족이 바뀌었어요. 누구에게 보낼지 다시 확인해 주세요.");
        }
        if ((imageId == null) != (questionNumber == null)) throw ApiException.badRequest("공유할 활동 사진과 문제 번호를 확인해 주세요.");
        var image = imageId == null ? null : images.reference(owner, imageId);
        String message = image == null ? "오늘 뇌춘시대에서 ‘" + title.strip() + "’ 활동을 마쳤어요! 저와 함께 기뻐해 주세요."
            : "뇌춘시대에서 ‘" + title.strip() + "’ 활동의 " + questionNumber + "번 문제를 풀었어요!";
        var account = recipientAccount(user, recipient);
        try {
            withAccess(user, token -> {
                var friend = findFriend(account, token);
                kakao.sendFamilyMessage(token, friend.uuid(), message, messageUrl.toString(), image);
                return null;
            });
            user.kakaoFamilyLastMessageId = requestId;
            user.kakaoFamilyLastMessageSent = true;
        } catch (ApiException error) {
            if ("KAKAO_FAMILY_SEND_UNKNOWN".equals(error.code)) {
                user.kakaoFamilyLastMessageId = requestId;
                user.kakaoFamilyLastMessageSent = false;
            }
            throw error;
        }
    }

    private UserAccount locked(UUID owner) {
        return users.lockById(owner).orElseThrow(ApiException::unauthorized);
    }

    private UserAccount recipientAccount(UserAccount user, UUID recipient) {
        if (user.id.equals(recipient)) throw missingRecipient();
        return users.findById(recipient).filter(account -> account.kakaoId != null).orElseThrow(KakaoFamilyService::missingRecipient);
    }

    private KakaoLoginGateway.Friend findFriend(UserAccount account, String token) {
        return kakao.friends(token).stream().filter(friend -> Objects.equals(friend.id(), account.kakaoId))
            .findFirst().orElseThrow(KakaoFamilyService::missingRecipient);
    }

    private static ApiException missingRecipient() {
        return new ApiException(HttpStatus.CONFLICT, "KAKAO_FAMILY_RECIPIENT_UNAVAILABLE",
            "지금은 이 가족에게 보낼 수 없어요. 가족의 카카오 친구 목록 동의 상태를 확인해 주세요.");
    }

    private <T> T withAccess(UserAccount user, Function<String, T> action) {
        requireAvailable(user);
        var credentials = readCredentials(user);
        if (credentials == null) throw KakaoLoginGateway.consentRequired();
        try {
            if (!credentials.accessExpiresAt().isAfter(Instant.now().plusSeconds(45))) {
                if (!credentials.refreshExpiresAt().isAfter(Instant.now())) throw KakaoLoginGateway.consentRequired();
                credentials = kakao.refresh(credentials, clientId, secret);
                user.kakaoFamilyCredentials = vault.seal(user.id, credentials);
            }
            return action.apply(credentials.accessToken());
        } catch (ApiException error) {
            if ("KAKAO_FAMILY_CONSENT_REQUIRED".equals(error.code)) user.kakaoFamilyCredentials = null;
            throw error;
        }
    }

    private Settings view(UserAccount user) {
        boolean available = available(user);
        var credentials = available ? readCredentials(user) : null;
        var recipient = user.kakaoFamilyRecipientId == null ? null : new Recipient(user.kakaoFamilyRecipientId, user.kakaoFamilyRecipientName);
        boolean canSend = credentials != null && (credentials.accessExpiresAt().isAfter(Instant.now())
            || credentials.refreshExpiresAt().isAfter(Instant.now()));
        return new Settings(available, user.kakaoFamilyReceiving, canSend, recipient);
    }

    private KakaoLoginGateway.Credentials readCredentials(UserAccount user) {
        if (user.kakaoFamilyCredentials == null) return null;
        try {
            return vault.open(user.id, user.kakaoFamilyCredentials);
        } catch (ApiException expiredOrRotated) {
            return null;
        }
    }

    private boolean available(UserAccount user) {
        return user.kakaoId != null && !clientId.isBlank() && !secret.isBlank()
            && messageUrl.getHost() != null && messageUrl.getUserInfo() == null
            && ("https".equals(messageUrl.getScheme()) || "http".equals(messageUrl.getScheme()));
    }

    private void requireAvailable(UserAccount user) {
        if (!available(user)) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "KAKAO_FAMILY_NOT_AVAILABLE",
            "가족 알림을 이용하려면 카카오로 로그인하고 서비스 설정을 확인해 주세요.");
    }

    private static String recipientName(KakaoLoginGateway.Friend friend, UserAccount account) {
        String value = friend.name().isBlank() ? account.name : friend.name();
        int max = 120;
        if (value.length() <= max) return value;
        return value.substring(0, Character.isHighSurrogate(value.charAt(max - 1)) ? max - 1 : max);
    }
}
