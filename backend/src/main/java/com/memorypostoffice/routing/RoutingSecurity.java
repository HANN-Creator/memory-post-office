package com.memorypostoffice.routing;

import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class RoutingSecurity {
    @Bean SecurityFilterChain routingFilterChain(HttpSecurity http, @Value("${app.cors-origins:}") String origins) throws Exception {
        var cors = new CorsConfiguration();
        cors.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(value -> !value.isBlank()).toList());
        cors.setAllowedMethods(List.of("GET", "POST", "OPTIONS"));
        cors.setAllowedHeaders(List.of("Content-Type"));
        cors.setAllowCredentials(false);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/v1/walk-routing/**", cors);
        return http.cors(value -> value.configurationSource(source))
            // Public coordinate queries do not use cookies or sessions.
            .csrf(value -> value.disable())
            .sessionManagement(value -> value.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .formLogin(value -> value.disable()).httpBasic(value -> value.disable()).logout(value -> value.disable())
            .authorizeHttpRequests(value -> value
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/v1/walk-routing/status").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/walk-routing/pedestrian").permitAll()
                .anyRequest().denyAll())
            .exceptionHandling(value -> value.authenticationEntryPoint((request, response, error) -> unavailable(response))
                .accessDeniedHandler((request, response, error) -> unavailable(response)))
            .build();
    }
    private static void unavailable(jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException {
        response.setStatus(403);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"code\":\"ROUTING_SERVICE_ONLY\",\"message\":\"지금은 메인 화면 미리보기에서 산책 길찾기를 이용할 수 있어요.\",\"fields\":{}}");
    }
}
