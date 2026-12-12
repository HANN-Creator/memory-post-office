package com.memorypostoffice.api.auth;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.legacy-auth-enabled", havingValue = "true")
@RestController
class KakaoFamilyController {
    record RetiredSettings(boolean available, boolean receiving, boolean canSend) {}

    // Older Android versions read these flags before offering the device share menu.
    @GetMapping("/api/v1/me/kakao-family")
    ResponseEntity<RetiredSettings> settings() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .body(new RetiredSettings(false, false, false));
    }
}
