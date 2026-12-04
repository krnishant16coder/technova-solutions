package com.company.agency.security;

import com.company.agency.config.AppProperties;
import com.company.agency.user.Role;
import com.company.agency.user.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private JwtService jwtService;
    private User user;

    @BeforeEach
    void setUp() {
        AppProperties properties = new AppProperties();
        properties.getJwt().setSecret("test-secret-value-with-at-least-thirty-two-bytes");
        properties.getJwt().setIssuer("technova-test");
        properties.getJwt().setAccessTtlSeconds(900);
        jwtService = new JwtService(properties);

        user = new User("admin@example.com", "hash", "Test Admin", Role.SUPER_ADMIN);
        user.setId(UUID.randomUUID());
    }

    @Test
    void generatesTokenWithExpectedClaims() {
        String token = jwtService.generateAccessToken(user);
        Claims claims = jwtService.parseAccessToken(token);

        assertThat(claims.getSubject()).isEqualTo(user.getId().toString());
        assertThat(claims.getIssuer()).isEqualTo("technova-test");
        assertThat(claims.get("email", String.class)).isEqualTo("admin@example.com");
        assertThat(claims.get("role", String.class)).isEqualTo("SUPER_ADMIN");
        assertThat(jwtService.extractUserId(token)).isEqualTo(user.getId());
    }

    @Test
    void rejectsTokenSignedWithAnotherSecret() {
        AppProperties other = new AppProperties();
        other.getJwt().setSecret("another-secret-value-with-at-least-thirty-two-bytes");
        other.getJwt().setIssuer("technova-test");
        String foreignToken = new JwtService(other).generateAccessToken(user);

        assertThatThrownBy(() -> jwtService.parseAccessToken(foreignToken))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rejectsShortSecret() {
        AppProperties properties = new AppProperties();
        properties.getJwt().setSecret("too-short");

        assertThatThrownBy(() -> new JwtService(properties))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }
}
