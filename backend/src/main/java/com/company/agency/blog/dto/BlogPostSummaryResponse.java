package com.company.agency.blog.dto;

import com.company.agency.blog.BlogPost;
import com.company.agency.blog.BlogStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BlogPostSummaryResponse(
        UUID id,
        String slug,
        String title,
        String excerpt,
        String coverImageUrl,
        CategorySummary category,
        String authorName,
        BlogStatus status,
        Instant publishedAt,
        Integer readingMinutes,
        List<String> tags,
        boolean featured
) {
    public record CategorySummary(UUID id, String name, String slug) {
        public static CategorySummary from(com.company.agency.blog.Category category) {
            return category == null ? null
                    : new CategorySummary(category.getId(), category.getName(), category.getSlug());
        }
    }

    public static BlogPostSummaryResponse from(BlogPost post) {
        return new BlogPostSummaryResponse(
                post.getId(),
                post.getSlug(),
                post.getTitle(),
                post.getExcerpt(),
                post.getCoverImageUrl(),
                CategorySummary.from(post.getCategory()),
                post.getAuthorName(),
                post.getStatus(),
                post.getPublishedAt(),
                post.getReadingMinutes(),
                post.getTags(),
                post.isFeatured()
        );
    }
}
