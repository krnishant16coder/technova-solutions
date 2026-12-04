package com.company.agency.blog;

import com.company.agency.audit.AuditService;
import com.company.agency.blog.dto.CategoryRequest;
import com.company.agency.blog.dto.CategoryResponse;
import com.company.agency.common.ApiResponse;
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
@RequestMapping("/api/v1/admin/blog/categories")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Blog Categories")
public class AdminBlogCategoryController {

    private final BlogService blogService;
    private final AuditService auditService;

    public AdminBlogCategoryController(BlogService blogService, AuditService auditService) {
        this.blogService = blogService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all categories")
    public ApiResponse<List<CategoryResponse>> list() {
        return ApiResponse.ok(blogService.adminCategories());
    }

    @PostMapping
    @Operation(summary = "Create a category")
    public ApiResponse<CategoryResponse> create(@Valid @RequestBody CategoryRequest request) {
        CategoryResponse created = blogService.createCategory(request);
        auditService.log("CATEGORY_CREATED", "CATEGORY", created.id().toString(),
                Map.of("name", created.name()));
        return ApiResponse.ok(created, "Category created.");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a category")
    public ApiResponse<CategoryResponse> update(@PathVariable UUID id, @Valid @RequestBody CategoryRequest request) {
        CategoryResponse updated = blogService.updateCategory(id, request);
        auditService.log("CATEGORY_UPDATED", "CATEGORY", id.toString(), Map.of("name", updated.name()));
        return ApiResponse.ok(updated, "Category updated.");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an unused category")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        blogService.deleteCategory(id);
        auditService.log("CATEGORY_DELETED", "CATEGORY", id.toString(), Map.of());
        return ApiResponse.message("Category deleted.");
    }
}
