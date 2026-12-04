package com.company.agency.auth;

import com.company.agency.auth.dto.UserResponse;

record AuthResult(
        String accessToken,
        long expiresIn,
        String refreshToken,
        UserResponse user
) {
}
