package com.company.agency.servicecatalog.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ServiceRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be at most 150 characters")
        String title,

        @Size(max = 150, message = "Slug must be at most 150 characters")
        String slug,

        @NotBlank(message = "Short description is required")
        @Size(max = 500, message = "Short description must be at most 500 characters")
        String shortDescription,

        @NotBlank(message = "Description is required")
        String description,

        String detailedInformation,

        @Size(max = 80, message = "Icon name is too long")
        String icon,

        @Size(max = 2048, message = "Image URL is too long")
        String imageUrl,

        @Size(max = 30, message = "At most 30 features are allowed")
        List<@Size(max = 200, message = "Each feature must be at most 200 characters") String> features,

        @Size(max = 30, message = "At most 30 technologies are allowed")
        List<@Size(max = 100, message = "Each technology must be at most 100 characters") String> technologies,

        @Size(max = 30, message = "At most 30 benefits are allowed")
        List<@Size(max = 200, message = "Each benefit must be at most 200 characters") String> benefits,

        @Size(max = 160, message = "SEO title must be at most 160 characters")
        String seoTitle,

        @Size(max = 320, message = "SEO description must be at most 320 characters")
        String seoDescription,

        @Size(max = 80, message = "CTA label must be at most 80 characters")
        String ctaLabel,

        @Size(max = 255, message = "CTA URL is too long")
        String ctaUrl,

        Boolean published,

        @Min(value = 0, message = "Display order cannot be negative")
        Integer displayOrder
) {
}
