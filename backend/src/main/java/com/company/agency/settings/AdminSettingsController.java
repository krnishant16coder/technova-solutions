package com.company.agency.settings;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import com.company.agency.settings.dto.SiteSettingsResponse;
import com.company.agency.settings.dto.UpdateSettingsRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/settings")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Settings")
public class AdminSettingsController {

    private final SettingsService settingsService;
    private final AuditService auditService;

    public AdminSettingsController(SettingsService settingsService, AuditService auditService) {
        this.settingsService = settingsService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "Get all website settings")
    public ApiResponse<SiteSettingsResponse> get() {
        return ApiResponse.ok(new SiteSettingsResponse(settingsService.allSettings()));
    }

    @PutMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Update website settings (SUPER_ADMIN only)")
    public ApiResponse<SiteSettingsResponse> update(@Valid @RequestBody UpdateSettingsRequest request) {
        Map<String, String> updated = settingsService.update(request.settings());
        auditService.log("SETTINGS_UPDATED", "SETTINGS", null,
                Map.of("keys", request.settings().keySet().stream().sorted().toList()));
        return ApiResponse.ok(new SiteSettingsResponse(updated), "Settings saved.");
    }
}
