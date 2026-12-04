package com.company.agency.auth.dto;

import com.company.agency.user.User;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String email,
        String fullName,
        String role
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRole().name());
    }
}
