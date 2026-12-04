package com.company.agency.testimonial.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TestimonialRequest(
        @NotBlank(message = "Client name is required")
        @Size(max = 150, message = "Client name must be at most 150 characters")
        String clientName,

        @Size(max = 150, message = "Client role must be at most 150 characters")
        String clientRole,

        @Size(max = 180, message = "Client company must be at most 180 characters")
        String clientCompany,

        @NotBlank(message = "Testimonial content is required")
        @Size(max = 2000, message = "Testimonial must be at most 2000 characters")
        String content,

        @Min(value = 1, message = "Rating must be between 1 and 5")
        @Max(value = 5, message = "Rating must be between 1 and 5")
        Integer rating,

        @Size(max = 2048, message = "Avatar URL is too long")
        String avatarUrl,

        Boolean published,

        @Min(value = 0, message = "Display order cannot be negative")
        Integer displayOrder
) {
}
