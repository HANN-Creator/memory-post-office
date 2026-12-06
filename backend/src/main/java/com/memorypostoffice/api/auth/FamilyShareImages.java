package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
class FamilyShareImages {
    static final String IMAGE_PATH = "/api/v1/kakao-family/images/";
    private final FamilyShareImageRepository images;

    FamilyShareImages(FamilyShareImageRepository images) {
        this.images = images;
    }

    // Keep existing photo links working for their original seven-day lifetime.
    byte[] read(UUID id) {
        var cutoff = Instant.now().minus(7, ChronoUnit.DAYS);
        return images.findByIdAndCreatedAtGreaterThanEqual(id, cutoff).orElseThrow(ApiException::notFound).jpeg;
    }
}
