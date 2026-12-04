package com.company.agency.settings.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record UpdateSettingsRequest(
        @NotNull(message = "Settings are required")
        Map<String, String> settings
) {
}
