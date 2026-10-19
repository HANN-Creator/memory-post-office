package com.memorypostoffice.api.common;

import java.util.List;
import org.springframework.data.domain.*;

public record PageResult<T>(List<T> items, int page, boolean hasNext) {
    public static Pageable request(int page, int size) {
        if (page < 0 || page > 10000 || size < 1 || size > 50) throw ApiException.badRequest("페이지와 개수를 확인해 주세요.");
        return PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id"));
    }
    public static <T> PageResult<T> of(Page<T> result) { return new PageResult<>(result.getContent(), result.getNumber(), result.hasNext()); }
}
