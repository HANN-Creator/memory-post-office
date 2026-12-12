package com.memorypostoffice.api.auth;

import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.legacy-auth-enabled", havingValue = "true")
@RestController
class FamilyShareImageController {
    private final FamilyShareImages images;

    FamilyShareImageController(FamilyShareImages images) { this.images = images; }

    @GetMapping(FamilyShareImages.IMAGE_PATH + "{id}.jpg")
    ResponseEntity<byte[]> image(@PathVariable UUID id) {
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).cacheControl(CacheControl.noStore()).body(images.read(id));
    }
}
