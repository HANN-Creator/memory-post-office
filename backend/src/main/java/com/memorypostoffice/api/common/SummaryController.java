package com.memorypostoffice.api.common;
import com.memorypostoffice.api.auth.UserPrincipal;
import com.memorypostoffice.api.activity.AttemptRepository;
import com.memorypostoffice.api.walk.WalkRepository;
import com.memorypostoffice.api.postcard.PostcardRepository;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
@RestController
public class SummaryController {
    private final AttemptRepository activities; private final WalkRepository walks; private final PostcardRepository postcards;
    public SummaryController(AttemptRepository activities, WalkRepository walks, PostcardRepository postcards) { this.activities = activities; this.walks = walks; this.postcards = postcards; }
    @GetMapping("/api/v1/me/summary") @Transactional(readOnly = true)
    Map<String, Long> summary(@AuthenticationPrincipal UserPrincipal user) { return Map.of("completedActivities", activities.countByUserIdAndCorrectTrue(user.id()), "walkDemos", walks.countByUserId(user.id()), "postcards", postcards.countByUserId(user.id())); }
}
