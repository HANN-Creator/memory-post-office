package com.memorypostoffice.api.auth;

import com.memorypostoffice.api.common.ApiException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;
import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class FamilyShareImages {
    static final String IMAGE_PATH = "/api/v1/kakao-family/images/";
    static final int MAX_ENCODED_LENGTH = 2_000_000;

    record Reference(String url, int width, int height) {}
    private record Picture(byte[] jpeg, int width, int height) {}

    private final JdbcTemplate db;
    private final UserRepository users;
    private final URI imageOrigin;

    FamilyShareImages(JdbcTemplate db, UserRepository users,
        @Value("${app.kakao.redirect-uri:http://localhost:8080/api/v1/auth/kakao/callback}") URI redirect) {
        this.db = db;
        this.users = users;
        this.imageOrigin = redirect.resolve("/");
    }

    @Transactional
    public UUID add(UUID owner, String base64) {
        if (!"https".equals(imageOrigin.getScheme()) || imageOrigin.getHost() == null || imageOrigin.getUserInfo() != null) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "KAKAO_FAMILY_IMAGE_UNAVAILABLE", "카카오톡 전송에 사용할 이미지 주소가 설정되지 않았어요.");
        }
        users.lockById(owner).orElseThrow(ApiException::unauthorized);
        var now = OffsetDateTime.now(ZoneOffset.UTC);
        int recent = db.queryForObject("SELECT COUNT(*) FROM family_share_images WHERE owner_id = ? AND created_at >= ?",
            Integer.class, owner, now.minusDays(1));
        if (recent >= 30) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "KAKAO_FAMILY_IMAGE_LIMIT", "오늘 사진을 여러 번 공유했어요. 내일 다시 시도해 주세요.");
        var picture = readPicture(base64);
        UUID id = UUID.randomUUID();
        db.update("DELETE FROM family_share_images WHERE created_at < ?", cutoff());
        db.update("INSERT INTO family_share_images (id, owner_id, created_at, width, height, jpeg) VALUES (?, ?, ?, ?, ?, ?)",
            id, owner, now, picture.width(), picture.height(), picture.jpeg());
        return id;
    }

    Reference reference(UUID owner, UUID id) {
        var results = db.query("SELECT width, height FROM family_share_images WHERE id = ? AND owner_id = ? AND created_at >= ?",
            (row, index) -> new Reference(imageOrigin.resolve(IMAGE_PATH + id + ".jpg").toString(), row.getInt(1), row.getInt(2)),
            id, owner, cutoff());
        return results.stream().findFirst().orElseThrow(() ->
            new ApiException(HttpStatus.GONE, "KAKAO_FAMILY_IMAGE_EXPIRED", "공유할 사진을 다시 준비해 주세요."));
    }

    byte[] read(UUID id) {
        var results = db.query("SELECT jpeg FROM family_share_images WHERE id = ? AND created_at >= ?",
            (row, index) -> row.getBytes(1), id, cutoff());
        return results.stream().findFirst().orElseThrow(ApiException::notFound);
    }

    private static OffsetDateTime cutoff() {
        return Instant.now().minus(7, ChronoUnit.DAYS).atOffset(ZoneOffset.UTC);
    }

    private static Picture readPicture(String base64) {
        try {
            byte[] bytes = Base64.getDecoder().decode(base64);
            try (var stream = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
                var readers = ImageIO.getImageReadersByFormatName("JPEG");
                var reader = readers.next();
                try {
                    reader.setInput(stream, true, true);
                    int width = reader.getWidth(0);
                    int height = reader.getHeight(0);
                    if (width < 1 || height < 1 || width > 1200 || height > 1800) throw invalidPicture();
                    var clean = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
                    var graphics = clean.createGraphics();
                    try { graphics.drawImage(reader.read(0), 0, 0, null); }
                    finally { graphics.dispose(); }
                    var output = new ByteArrayOutputStream();
                    ImageIO.write(clean, "JPEG", output);
                    return new Picture(output.toByteArray(), width, height);
                } finally { reader.dispose(); }
            }
        } catch (IOException | IllegalArgumentException invalid) {
            throw invalidPicture();
        }
    }

    private static ApiException invalidPicture() {
        return ApiException.badRequest("공유할 활동 사진을 읽을 수 없어요. 다시 준비해 주세요.");
    }
}
