package com.company.agency.portfolio;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import com.company.agency.common.PageResponse;
import com.company.agency.portfolio.dto.ProjectRequest;
import com.company.agency.portfolio.dto.ProjectResponse;
import com.company.agency.portfolio.dto.ProjectSummaryResponse;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/projects")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Portfolio")
public class AdminPortfolioController {

    private final PortfolioService portfolioService;
    private final AuditService auditService;

    public AdminPortfolioController(PortfolioService portfolioService, AuditService auditService) {
        this.portfolioService = portfolioService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List projects with search and filters")
    public ApiResponse<PageResponse<ProjectSummaryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean published) {
        return ApiResponse.ok(portfolioService.adminList(page, size, q, category, published));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a project by id")
    public ApiResponse<ProjectResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(portfolioService.adminById(id));
    }

    @PostMapping
    @Operation(summary = "Create a project")
    public ApiResponse<ProjectResponse> create(@Valid @RequestBody ProjectRequest request) {
        ProjectResponse created = portfolioService.create(request);
        auditService.log("PROJECT_CREATED", "PROJECT", created.id().toString(),
                Map.of("title", created.title(), "published", created.published()));
        return ApiResponse.ok(created, "Project created.");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a project")
    public ApiResponse<ProjectResponse> update(@PathVariable UUID id, @Valid @RequestBody ProjectRequest request) {
        ProjectResponse updated = portfolioService.update(id, request);
        auditService.log("PROJECT_UPDATED", "PROJECT", updated.id().toString(),
                Map.of("title", updated.title(), "published", updated.published()));
        return ApiResponse.ok(updated, "Project updated.");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a project")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        portfolioService.delete(id);
        auditService.log("PROJECT_DELETED", "PROJECT", id.toString(), Map.of());
        return ApiResponse.message("Project deleted.");
    }
}
