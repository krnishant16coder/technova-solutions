package com.company.agency.portfolio.dto;

import com.company.agency.portfolio.Project;
import com.company.agency.portfolio.ProjectImage;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ProjectResponse(
        UUID id,
        String slug,
        String title,
        String summary,
        String description,
        String category,
        String coverImageUrl,
        String demoUrl,
        String githubUrl,
        List<String> technologies,
        String challenge,
        String solution,
        String outcome,
        String clientDisplayName,
        Integer completedYear,
        boolean featured,
        boolean published,
        int displayOrder,
        String seoTitle,
        String seoDescription,
        List<Image> images,
        List<ProjectSummaryResponse> relatedProjects,
        Instant createdAt,
        Instant updatedAt
) {
    public record Image(UUID id, String imageUrl, String altText, int displayOrder) {
        public static Image from(ProjectImage image) {
            return new Image(image.getId(), image.getImageUrl(), image.getAltText(), image.getDisplayOrder());
        }
    }

    public static ProjectResponse from(Project project, List<ProjectSummaryResponse> related) {
        return new ProjectResponse(
                project.getId(),
                project.getSlug(),
                project.getTitle(),
                project.getSummary(),
                project.getDescription(),
                project.getCategory(),
                project.getCoverImageUrl(),
                project.getDemoUrl(),
                project.getGithubUrl(),
                project.getTechnologies(),
                project.getChallenge(),
                project.getSolution(),
                project.getOutcome(),
                project.getClientDisplayName(),
                project.getCompletedYear(),
                project.isFeatured(),
                project.isPublished(),
                project.getDisplayOrder(),
                project.getSeoTitle(),
                project.getSeoDescription(),
                project.getImages().stream().map(Image::from).toList(),
                related,
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }
}
