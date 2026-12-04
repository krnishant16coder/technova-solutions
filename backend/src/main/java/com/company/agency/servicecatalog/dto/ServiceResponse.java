package com.company.agency.servicecatalog.dto;

import com.company.agency.servicecatalog.ServiceOffering;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ServiceResponse(
        UUID id,
        String slug,
        String title,
        String shortDescription,
        String description,
        String detailedInformation,
        String icon,
        String imageUrl,
        List<String> features,
        List<String> technologies,
        List<String> benefits,
        String seoTitle,
        String seoDescription,
        String ctaLabel,
        String ctaUrl,
        boolean published,
        int displayOrder,
        Instant createdAt,
        Instant updatedAt
) {
    public static ServiceResponse from(ServiceOffering service) {
        return new ServiceResponse(
                service.getId(),
                service.getSlug(),
                service.getTitle(),
                service.getShortDescription(),
                service.getDescription(),
                service.getDetailedInformation(),
                service.getIcon(),
                service.getImageUrl(),
                service.getFeatures(),
                service.getTechnologies(),
                service.getBenefits(),
                service.getSeoTitle(),
                service.getSeoDescription(),
                service.getCtaLabel(),
                service.getCtaUrl(),
                service.isPublished(),
                service.getDisplayOrder(),
                service.getCreatedAt(),
                service.getUpdatedAt()
        );
    }
}
