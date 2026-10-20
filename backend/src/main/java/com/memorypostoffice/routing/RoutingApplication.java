package com.memorypostoffice.routing;

import com.memorypostoffice.api.common.ApiErrors;
import com.memorypostoffice.api.walk.TmapWalkingGateway;
import com.memorypostoffice.api.walk.WalkingRoutingController;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;

@SpringBootApplication(excludeName = {
    "org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration",
    "org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration"
})
@Import({TmapWalkingGateway.class, WalkingRoutingController.class, ApiErrors.class})
public class RoutingApplication {
    public static void main(String[] args) {
        SpringApplication.run(RoutingApplication.class, args);
    }
}
