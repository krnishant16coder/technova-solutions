package com.company.agency.common.storage;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/uploads")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Uploads")
public class AdminUploadController {

    private final ImageStorageService imageStorageService;
    private final AuditService auditService;

    public AdminUploadController(ImageStorageService imageStorageService, AuditService auditService) {
        this.imageStorageService = imageStorageService;
        this.auditService = auditService;
    }

    @PostMapping
    @Operation(summary = "Upload an image (Cloudinary or local fallback)")
    public ApiResponse<StoredImage> upload(@RequestParam("file") MultipartFile file) {
        StoredImage stored = imageStorageService.store(file);
        auditService.log("IMAGE_UPLOADED", "IMAGE", stored.publicId(),
                Map.of("url", stored.url()));
        return ApiResponse.ok(stored, "Image uploaded.");
    }
}
