package com.company.agency.portfolio.dto;

import com.company.agency.portfolio.Project;

import java.util.List;
import java.util.UUID;

public record ProjectSummaryResponse(
        UUID id,
        String slug,
        String title,
        String summary,
        String category,
        String coverImageUrl,
        List<String> technologies,
        boolean featured,
        boolean published,
        Integer completedYear,
        int displayOrder
) {
    public static ProjectSummaryResponse from(Project project) {
        return new ProjectSummaryResponse(
                project.getId(),
                project.getSlug(),
                project.getTitle(),
                project.getSummary(),
                project.getCategory(),
                project.getCoverImageUrl(),
                project.getTechnologies(),
                project.isFeatured(),
                project.isPublished(),
                project.getCompletedYear(),
                project.getDisplayOrder()
        );
    }
}
