package com.company.agency.settings;

import com.company.agency.common.ApiResponse;
import com.company.agency.settings.dto.PublicSettingsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/settings")
@Tag(name = "Settings", description = "Public company and website settings")
public class PublicSettingsController {

    private final SettingsService settingsService;

    public PublicSettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/public")
    @Operation(summary = "Get public website settings")
    public ApiResponse<PublicSettingsResponse> publicSettings() {
        return ApiResponse.ok(settingsService.publicSettings());
    }
}
