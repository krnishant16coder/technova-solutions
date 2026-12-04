package com.company.agency.auth;

import com.company.agency.config.AppProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class CookieService {

    public static final String REFRESH_COOKIE = "technova_refresh";

    private final AppProperties properties;

    public CookieService(AppProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie createRefreshCookie(String rawToken) {
        return ResponseCookie.from(REFRESH_COOKIE, rawToken)
                .httpOnly(true)
                .secure(properties.getCookie().isSecure())
                .sameSite(normalizedSameSite())
                .path("/api/v1/auth")
                .maxAge(Duration.ofDays(properties.getJwt().getRefreshTtlDays()))
                .build();
    }

    public ResponseCookie clearRefreshCookie() {
        return ResponseCookie.from(REFRESH_COOKIE, "")
                .httpOnly(true)
                .secure(properties.getCookie().isSecure())
                .sameSite(normalizedSameSite())
                .path("/api/v1/auth")
                .maxAge(Duration.ZERO)
                .build();
    }

    private String normalizedSameSite() {
        String configured = properties.getCookie().getSameSite();
        if (configured == null) {
            return "Lax";
        }
        return switch (configured.trim().toLowerCase()) {
            case "strict" -> "Strict";
            case "none" -> "None";
            default -> "Lax";
        };
    }
}
