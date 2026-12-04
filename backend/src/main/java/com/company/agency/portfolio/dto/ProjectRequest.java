package com.company.agency.portfolio.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ProjectRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 180, message = "Title must be at most 180 characters")
        String title,

        @Size(max = 150, message = "Slug must be at most 150 characters")
        String slug,

        @NotBlank(message = "Summary is required")
        @Size(max = 600, message = "Summary must be at most 600 characters")
        String summary,

        @NotBlank(message = "Description is required")
        String description,

        @NotBlank(message = "Category is required")
        @Size(max = 100, message = "Category must be at most 100 characters")
        String category,

        @Size(max = 2048, message = "Cover image URL is too long")
        String coverImageUrl,

        @Size(max = 2048, message = "Demo URL is too long")
        String demoUrl,

        @Size(max = 2048, message = "GitHub URL is too long")
        String githubUrl,

        @Size(max = 30, message = "At most 30 technologies are allowed")
        List<@Size(max = 100, message = "Each technology must be at most 100 characters") String> technologies,

        String challenge,
        String solution,
        String outcome,

        @Size(max = 150, message = "Client display name must be at most 150 characters")
        String clientDisplayName,

        @Min(value = 1980, message = "Year must be 1980 or later")
        @Max(value = 2100, message = "Year must be 2100 or earlier")
        Integer completedYear,

        Boolean featured,
        Boolean published,

        @Min(value = 0, message = "Display order cannot be negative")
        Integer displayOrder,

        @Size(max = 160, message = "SEO title must be at most 160 characters")
        String seoTitle,

        @Size(max = 320, message = "SEO description must be at most 320 characters")
        String seoDescription,

        @Valid
        @Size(max = 20, message = "At most 20 project images are allowed")
        List<ProjectImageRequest> images
) {
}
