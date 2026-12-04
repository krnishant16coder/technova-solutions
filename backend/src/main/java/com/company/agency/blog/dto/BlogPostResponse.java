package com.company.agency.blog.dto;

import com.company.agency.blog.BlogPost;
import com.company.agency.blog.BlogStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BlogPostResponse(
        UUID id,
        String slug,
        String title,
        String excerpt,
        String content,
        String coverImageUrl,
        BlogPostSummaryResponse.CategorySummary category,
        String authorName,
        String authorRole,
        String authorAvatarUrl,
        BlogStatus status,
        Instant publishedAt,
        Integer readingMinutes,
        List<String> tags,
        String seoTitle,
        String seoDescription,
        boolean featured,
        List<BlogPostSummaryResponse> relatedPosts,
        Instant createdAt,
        Instant updatedAt
) {
    public static BlogPostResponse from(BlogPost post, List<BlogPostSummaryResponse> related) {
        return new BlogPostResponse(
                post.getId(),
                post.getSlug(),
                post.getTitle(),
                post.getExcerpt(),
                post.getContent(),
                post.getCoverImageUrl(),
                BlogPostSummaryResponse.CategorySummary.from(post.getCategory()),
                post.getAuthorName(),
                post.getAuthorRole(),
                post.getAuthorAvatarUrl(),
                post.getStatus(),
                post.getPublishedAt(),
                post.getReadingMinutes(),
                post.getTags(),
                post.getSeoTitle(),
                post.getSeoDescription(),
                post.isFeatured(),
                related,
                post.getCreatedAt(),
                post.getUpdatedAt()
        );
    }
}
