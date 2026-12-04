package com.company.agency.common;

import java.time.Instant;
import java.util.Map;

public record ApiError(
        boolean success,
        String message,
        String code,
        Instant timestamp,
        Map<String, String> fieldErrors,
        Long retryAfterSeconds
) {
    public static ApiError of(String message, String code) {
        return new ApiError(false, message, code, Instant.now(), null, null);
    }

    public static ApiError validation(String message, Map<String, String> fieldErrors) {
        return new ApiError(false, message, "VALIDATION_FAILED", Instant.now(), fieldErrors, null);
    }

    public static ApiError rateLimited(String message, long retryAfterSeconds) {
        return new ApiError(false, message, "RATE_LIMITED", Instant.now(), null, retryAfterSeconds);
    }
}
