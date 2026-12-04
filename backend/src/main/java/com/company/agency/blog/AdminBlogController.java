package com.company.agency.blog;

import com.company.agency.audit.AuditService;
import com.company.agency.blog.dto.BlogPostRequest;
import com.company.agency.blog.dto.BlogPostResponse;
import com.company.agency.blog.dto.BlogPostSummaryResponse;
import com.company.agency.common.ApiResponse;
import com.company.agency.common.PageResponse;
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
@RequestMapping("/api/v1/admin/blog")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Blog")
public class AdminBlogController {

    private final BlogService blogService;
    private final AuditService auditService;

    public AdminBlogController(BlogService blogService, AuditService auditService) {
        this.blogService = blogService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List articles with search and filters")
    public ApiResponse<PageResponse<BlogPostSummaryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) BlogStatus status,
            @RequestParam(required = false) UUID categoryId) {
        return ApiResponse.ok(blogService.adminList(page, size, q, status, categoryId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an article")
    public ApiResponse<BlogPostResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(blogService.adminById(id));
    }

    @PostMapping
    @Operation(summary = "Create an article")
    public ApiResponse<BlogPostResponse> create(@Valid @RequestBody BlogPostRequest request) {
        BlogPostResponse created = blogService.create(request);
        auditService.log("ARTICLE_CREATED", "BLOG_POST", created.id().toString(),
                Map.of("title", created.title(), "status", created.status().name()));
        return ApiResponse.ok(created, "Article created.");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an article")
    public ApiResponse<BlogPostResponse> update(@PathVariable UUID id, @Valid @RequestBody BlogPostRequest request) {
        BlogPostResponse updated = blogService.update(id, request);
        auditService.log("ARTICLE_UPDATED", "BLOG_POST", id.toString(),
                Map.of("title", updated.title(), "status", updated.status().name()));
        return ApiResponse.ok(updated, "Article updated.");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an article")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        blogService.delete(id);
        auditService.log("ARTICLE_DELETED", "BLOG_POST", id.toString(), Map.of());
        return ApiResponse.message("Article deleted.");
    }
}
