package com.company.agency.blog;

import com.company.agency.blog.dto.BlogPostResponse;
import com.company.agency.blog.dto.BlogPostSummaryResponse;
import com.company.agency.blog.dto.CategoryResponse;
import com.company.agency.common.ApiResponse;
import com.company.agency.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/blog")
@Tag(name = "Blog", description = "Published articles and categories")
public class PublicBlogController {

    private final BlogService blogService;

    public PublicBlogController(BlogService blogService) {
        this.blogService = blogService;
    }

    @GetMapping
    @Operation(summary = "List published articles")
    public ApiResponse<PageResponse<BlogPostSummaryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(blogService.publicList(page, size, category, q));
    }

    @GetMapping("/featured")
    @Operation(summary = "List featured articles")
    public ApiResponse<List<BlogPostSummaryResponse>> featured(@RequestParam(defaultValue = "3") int limit) {
        return ApiResponse.ok(blogService.featured(limit));
    }

    @GetMapping("/categories")
    @Operation(summary = "List categories that contain published articles")
    public ApiResponse<List<CategoryResponse>> categories() {
        return ApiResponse.ok(blogService.publicCategories());
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get a published article by slug")
    public ApiResponse<BlogPostResponse> get(@PathVariable String slug) {
        return ApiResponse.ok(blogService.publicBySlug(slug));
    }
}
