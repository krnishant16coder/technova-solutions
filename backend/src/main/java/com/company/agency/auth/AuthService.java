package com.company.agency.auth;

import com.company.agency.audit.AuditService;
import com.company.agency.auth.dto.LoginRequest;
import com.company.agency.auth.dto.UserResponse;
import com.company.agency.common.exception.UnauthorizedException;
import com.company.agency.config.AppProperties;
import com.company.agency.security.JwtService;
import com.company.agency.security.RateLimitService;
import com.company.agency.user.User;
import com.company.agency.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Duration LOGIN_WINDOW = Duration.ofMinutes(15);

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final RateLimitService rateLimitService;
    private final AuditService auditService;
    private final String dummyPasswordHash;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AppProperties appProperties,
                       RateLimitService rateLimitService,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
        this.rateLimitService = rateLimitService;
        this.auditService = auditService;
        this.dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    @Transactional
    public AuthResult login(LoginRequest request, String ipAddress, String userAgent) {
        String email = request.email().trim().toLowerCase();
        rateLimitService.check("login:ip:" + safeKey(ipAddress), 15, LOGIN_WINDOW);
        rateLimitService.check("login:email:" + email, 8, LOGIN_WINDOW);

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            passwordEncoder.matches(request.password(), dummyPasswordHash);
            auditService.logAnonymous("LOGIN_FAILED", "USER", null, Map.of("email", email, "reason", "unknown_account"));
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            auditService.logAnonymous("LOGIN_FAILED", "USER", user.getId().toString(),
                    Map.of("email", email, "reason", "bad_password"));
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (!user.isEnabled()) {
            auditService.logAnonymous("LOGIN_FAILED", "USER", user.getId().toString(),
                    Map.of("email", email, "reason", "disabled"));
            throw new UnauthorizedException("Invalid email or password.");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        rateLimitService.reset("login:ip:" + safeKey(ipAddress));
        rateLimitService.reset("login:email:" + email);

        String rawRefresh = newRawToken();
        createRefreshToken(user, rawRefresh, ipAddress, userAgent);
        String accessToken = jwtService.generateAccessToken(user);
        auditService.log(user, "LOGIN_SUCCESS", "USER", user.getId().toString(), Map.of("email", email));

        return new AuthResult(accessToken, jwtService.getAccessTtlSeconds(), rawRefresh, UserResponse.from(user));
    }

    @Transactional
    public AuthResult refresh(String rawRefreshToken, String ipAddress, String userAgent) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Your session has expired. Please sign in again.");
        }
        rateLimitService.check("refresh:ip:" + safeKey(ipAddress), 60, Duration.ofHours(1));
        String hash = hash(rawRefreshToken);
        RefreshToken stored = refreshTokenRepository.findForUpdateByTokenHash(hash)
                .orElseThrow(() -> new UnauthorizedException("Your session has expired. Please sign in again."));

        if (stored.isRevoked()) {
            // A rotated token was presented again. Treat this as possible theft.
            refreshTokenRepository.revokeAllForUser(stored.getUser().getId());
            auditService.logAnonymous("REFRESH_TOKEN_REUSE", "USER", stored.getUser().getId().toString(),
                    Map.of("email", stored.getUser().getEmail()));
            throw new UnauthorizedException("Your session has expired. Please sign in again.");
        }

        if (!stored.getExpiresAt().isAfter(Instant.now())) {
            stored.setRevoked(true);
            refreshTokenRepository.save(stored);
            throw new UnauthorizedException("Your session has expired. Please sign in again.");
        }

        User user = stored.getUser();
        if (!user.isEnabled()) {
            stored.setRevoked(true);
            refreshTokenRepository.save(stored);
            throw new UnauthorizedException("Your session has expired. Please sign in again.");
        }

        String newRaw = newRawToken();
        String newHash = hash(newRaw);
        stored.setRevoked(true);
        stored.setReplacedByHash(newHash);
        refreshTokenRepository.save(stored);
        createRefreshToken(user, newRaw, ipAddress, userAgent);

        String accessToken = jwtService.generateAccessToken(user);
        return new AuthResult(accessToken, jwtService.getAccessTtlSeconds(), newRaw, UserResponse.from(user));
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        refreshTokenRepository.findByTokenHash(hash(rawRefreshToken)).ifPresent(token -> {
            if (!token.isRevoked()) {
                token.setRevoked(true);
                refreshTokenRepository.save(token);
                auditService.logAnonymous("LOGOUT", "USER", token.getUser().getId().toString(),
                        Map.of("email", token.getUser().getEmail()));
            }
        });
    }

    @Transactional(readOnly = true)
    public UserResponse me(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Your account is no longer available."));
        return UserResponse.from(user);
    }

    @Scheduled(fixedDelay = 86_400_000, initialDelay = 60_000)
    @Transactional
    public void cleanUpExpiredRefreshTokens() {
        int removed = refreshTokenRepository.deleteExpired(Instant.now().minus(Duration.ofDays(30)));
        if (removed > 0) {
            log.info("Removed {} expired refresh tokens", removed);
        }
    }

    private void createRefreshToken(User user, String rawToken, String ipAddress, String userAgent) {
        RefreshToken token = new RefreshToken();
        token.setUser(user);
        token.setTokenHash(hash(rawToken));
        token.setExpiresAt(Instant.now().plus(Duration.ofDays(appProperties.getJwt().getRefreshTtlDays())));
        token.setIpAddress(ipAddress == null ? null : truncate(ipAddress, 64));
        token.setUserAgent(userAgent == null ? null : truncate(userAgent, 500));
        refreshTokenRepository.save(token);
    }

    private String newRawToken() {
        byte[] bytes = new byte[64];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hash(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(rawToken.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available", ex);
        }
    }

    private String safeKey(String value) {
        return value == null || value.isBlank() ? "unknown" : value;
    }

    private String truncate(String value, int max) {
        return value.length() <= max ? value : value.substring(0, max);
    }
}
