package com.company.agency.portfolio;

import com.company.agency.common.ApiResponse;
import com.company.agency.common.PageResponse;
import com.company.agency.portfolio.dto.ProjectResponse;
import com.company.agency.portfolio.dto.ProjectSummaryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
@Tag(name = "Portfolio", description = "Public portfolio")
public class PublicPortfolioController {

    private final PortfolioService portfolioService;

    public PublicPortfolioController(PortfolioService portfolioService) {
        this.portfolioService = portfolioService;
    }

    @GetMapping
    @Operation(summary = "List published projects")
    public ApiResponse<PageResponse<ProjectSummaryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(required = false) String category) {
        return ApiResponse.ok(portfolioService.publicList(page, size, category));
    }

    @GetMapping("/featured")
    @Operation(summary = "List featured published projects")
    public ApiResponse<List<ProjectSummaryResponse>> featured(@RequestParam(defaultValue = "6") int limit) {
        return ApiResponse.ok(portfolioService.featured(limit));
    }

    @GetMapping("/categories")
    @Operation(summary = "List published project categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok(portfolioService.categories());
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get a published project by slug")
    public ApiResponse<ProjectResponse> get(@PathVariable String slug) {
        return ApiResponse.ok(portfolioService.publicBySlug(slug));
    }
}
