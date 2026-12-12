package com.memorypostoffice.api.config;

import com.memorypostoffice.api.auth.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class SecurityConfig {
    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(12); }
    @Bean SecurityFilterChain security(HttpSecurity http, SessionRepository sessions, UserRepository users, TokenService tokens, @Value("${app.legacy-auth-enabled:false}") boolean legacyEnabled, @Value("${app.auth-limit:30}") int limit, @Qualifier("corsConfigurationSource") CorsConfigurationSource cors) throws Exception {
        return http.cors(value -> value.configurationSource(cors))
            // Only explicit Authorization bearer headers are accepted; cookies do not authenticate requests.
            .csrf(value -> value.disable()).sessionManagement(value -> value.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .formLogin(value -> value.disable()).httpBasic(value -> value.disable()).logout(value -> value.disable())
            .authorizeHttpRequests(value -> value
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/walk-routing/status").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/walk-routing/pedestrian").permitAll()
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/v1/activities", "/api/v1/activities/exercises", "/api/v1/activities/exercises/picture-match-v1", "/api/v1/walk-courses", "/api/v1/membership/plans").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/member", "/api/v1/auth/admin").permitAll()
                .requestMatchers("/api/v1/centers", "/api/v1/centers/**").hasAnyRole("MASTER", "CENTER_ADMIN")
                .requestMatchers("/api/v1/question-outcomes").hasRole("MEMBER")
                .requestMatchers(HttpMethod.GET, "/api/v1/auth/kakao/callback", "/api/v1/kakao-family/images/*.jpg")
                    .access((authentication, context) -> new org.springframework.security.authorization.AuthorizationDecision(legacyEnabled))
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/signup", "/api/v1/auth/login", "/api/v1/auth/recovery", "/api/v1/auth/password/reset",
                    "/api/v1/auth/kakao/start", "/api/v1/auth/kakao/finish", "/api/v1/auth/kakao/native")
                    .access((authentication, context) -> new org.springframework.security.authorization.AuthorizationDecision(legacyEnabled))
                .anyRequest().authenticated())
            .exceptionHandling(value -> value.authenticationEntryPoint((request, response, error) -> jsonError(response, 401, "UNAUTHORIZED", "다시 로그인해 주세요."))
                .accessDeniedHandler((request, response, error) -> jsonError(response, 403, "FORBIDDEN", "이 정보에 접근할 수 없어요.")))
            .addFilterBefore(new AuthRateLimitFilter(limit), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new TokenAuthFilter(sessions, users, tokens, legacyEnabled), UsernamePasswordAuthenticationFilter.class)
            .build();
    }
    @Bean CorsConfigurationSource corsConfigurationSource(@Value("${app.cors-origins}") String origins) {
        var cors = new CorsConfiguration(); cors.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(value -> !value.isBlank()).toList());
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")); cors.setAllowedHeaders(List.of("Authorization", "Content-Type")); cors.setAllowCredentials(false); cors.setMaxAge(600L);
        var source = new UrlBasedCorsConfigurationSource(); source.registerCorsConfiguration("/**", cors); return source;
    }
    private static void jsonError(HttpServletResponse response, int status, String code, String message) throws IOException {
        response.setStatus(status); response.setContentType("application/json"); response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"code\":\"" + code + "\",\"message\":\"" + message + "\",\"fields\":{}}");
    }
    private static class TokenAuthFilter extends OncePerRequestFilter {
        private final SessionRepository sessions;
        private final UserRepository users;
        private final TokenService tokens;
        private final boolean legacyEnabled;
        TokenAuthFilter(SessionRepository sessions, UserRepository users, TokenService tokens, boolean legacyEnabled) {
            this.sessions = sessions; this.users = users; this.tokens = tokens; this.legacyEnabled = legacyEnabled;
        }
        @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
            String header = request.getHeader("Authorization");
            if (header != null) {
                if (!header.matches("Bearer [A-Za-z0-9_-]{43}")) { jsonError(response, 401, "UNAUTHORIZED", "다시 로그인해 주세요."); return; }
                String hash = tokens.hash(header.substring(7));
                var session = sessions.findById(hash).filter(value -> value.expiresAt.isAfter(Instant.now()));
                var account = session.flatMap(value -> users.findById(value.userId))
                    .filter(user -> legacyEnabled || user.role != AccountRole.LEGACY);
                if (account.isEmpty()) { jsonError(response, 401, "UNAUTHORIZED", "다시 로그인해 주세요."); return; }
                var user = account.get();
                SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                    new UserPrincipal(user.id, hash, user.role, user.centerId), null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + user.role.name()))));
            }
            chain.doFilter(request, response);
        }
    }
    private static class AuthRateLimitFilter extends OncePerRequestFilter {
        private record Window(long start, int count) {}
        private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
        private final int limit;
        AuthRateLimitFilter(int limit) { this.limit = limit; }
        @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
            if (request.getMethod().equals("POST") && request.getRequestURI().startsWith("/api/v1/auth/") && !request.getRequestURI().endsWith("/logout")) {
                long now = System.currentTimeMillis(); long interval = 900_000;
                if (windows.size() > 5000) windows.entrySet().removeIf(entry -> now - entry.getValue().start >= interval);
                if (windows.size() > 10000) { jsonError(response, 429, "TOO_MANY_REQUESTS", "잠시 후 다시 시도해 주세요."); return; }
                var window = windows.compute(request.getRemoteAddr(), (key, old) -> old == null || now - old.start >= interval ? new Window(now, 1) : new Window(old.start, old.count + 1));
                if (window.count > limit) { response.setHeader("Retry-After", "900"); jsonError(response, 429, "TOO_MANY_REQUESTS", "요청이 많아요. 15분 후 다시 시도해 주세요."); return; }
            }
            chain.doFilter(request, response);
        }
    }
}
