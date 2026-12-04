package com.company.agency.blog.dto;

import com.company.agency.blog.Category;

import java.util.UUID;

public record CategoryResponse(
        UUID id,
        String name,
        String slug,
        String description,
        long publishedPosts
) {
    public static CategoryResponse from(Category category, long publishedPosts) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                publishedPosts
        );
    }
}
