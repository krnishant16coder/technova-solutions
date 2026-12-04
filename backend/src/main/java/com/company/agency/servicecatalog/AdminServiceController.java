package com.company.agency.servicecatalog;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import com.company.agency.servicecatalog.dto.ServiceRequest;
import com.company.agency.servicecatalog.dto.ServiceResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/services")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Services")
public class AdminServiceController {

    private final ServiceCatalogService serviceCatalogService;
    private final AuditService auditService;

    public AdminServiceController(ServiceCatalogService serviceCatalogService, AuditService auditService) {
        this.serviceCatalogService = serviceCatalogService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all services, including drafts")
    public ApiResponse<List<ServiceResponse>> list() {
        return ApiResponse.ok(serviceCatalogService.adminList());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a service by id")
    public ApiResponse<ServiceResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(serviceCatalogService.adminById(id));
    }

    @PostMapping
    @Operation(summary = "Create a service")
    public ApiResponse<ServiceResponse> create(@Valid @RequestBody ServiceRequest request) {
        ServiceResponse created = serviceCatalogService.create(request);
        auditService.log("SERVICE_CREATED", "SERVICE", created.id().toString(),
                Map.of("title", created.title(), "published", created.published()));
        return ApiResponse.ok(created, "Service created.");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a service")
    public ApiResponse<ServiceResponse> update(@PathVariable UUID id, @Valid @RequestBody ServiceRequest request) {
        ServiceResponse updated = serviceCatalogService.update(id, request);
        auditService.log("SERVICE_UPDATED", "SERVICE", updated.id().toString(),
                Map.of("title", updated.title(), "published", updated.published()));
        return ApiResponse.ok(updated, "Service updated.");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a service")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        serviceCatalogService.delete(id);
        auditService.log("SERVICE_DELETED", "SERVICE", id.toString(), Map.of());
        return ApiResponse.message("Service deleted.");
    }
}
