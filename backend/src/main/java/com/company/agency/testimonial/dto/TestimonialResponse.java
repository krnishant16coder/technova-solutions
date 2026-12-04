package com.company.agency.testimonial.dto;

import com.company.agency.testimonial.Testimonial;

import java.time.Instant;
import java.util.UUID;

public record TestimonialResponse(
        UUID id,
        String clientName,
        String clientRole,
        String clientCompany,
        String content,
        Integer rating,
        String avatarUrl,
        boolean published,
        int displayOrder,
        Instant createdAt,
        Instant updatedAt
) {
    public static TestimonialResponse from(Testimonial testimonial) {
        return new TestimonialResponse(
                testimonial.getId(),
                testimonial.getClientName(),
                testimonial.getClientRole(),
                testimonial.getClientCompany(),
                testimonial.getContent(),
                testimonial.getRating() == null ? null : testimonial.getRating().intValue(),
                testimonial.getAvatarUrl(),
                testimonial.isPublished(),
                testimonial.getDisplayOrder(),
                testimonial.getCreatedAt(),
                testimonial.getUpdatedAt()
        );
    }
}
