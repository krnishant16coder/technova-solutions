package com.company.agency.auth.dto;

public record AuthResponse(
        String accessToken,
        long expiresIn,
        UserResponse user
) {
}
