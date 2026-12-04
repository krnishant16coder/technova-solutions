package com.company.agency.blog.dto;

import com.company.agency.blog.BlogStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BlogPostRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 220, message = "Title must be at most 220 characters")
        String title,

        @Size(max = 180, message = "Slug must be at most 180 characters")
        String slug,

        @NotBlank(message = "Excerpt is required")
        @Size(max = 600, message = "Excerpt must be at most 600 characters")
        String excerpt,

        @NotBlank(message = "Content is required")
        String content,

        @Size(max = 2048, message = "Cover image URL is too long")
        String coverImageUrl,

        UUID categoryId,

        @NotBlank(message = "Author name is required")
        @Size(max = 150, message = "Author name must be at most 150 characters")
        String authorName,

        @Size(max = 150, message = "Author role must be at most 150 characters")
        String authorRole,

        @Size(max = 2048, message = "Author avatar URL is too long")
        String authorAvatarUrl,

        @NotNull(message = "Status is required")
        BlogStatus status,

        Instant publishedAt,

        @Min(value = 1, message = "Reading time must be at least 1 minute")
        @Max(value = 180, message = "Reading time must be at most 180 minutes")
        Integer readingMinutes,

        @Size(max = 15, message = "At most 15 tags are allowed")
        List<@Size(max = 50, message = "Each tag must be at most 50 characters") String> tags,

        @Size(max = 160, message = "SEO title must be at most 160 characters")
        String seoTitle,

        @Size(max = 320, message = "SEO description must be at most 320 characters")
        String seoDescription,

        Boolean featured
) {
}
