package com.company.agency.portfolio.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectImageRequest(
        @NotBlank(message = "Image URL is required")
        @Size(max = 2048, message = "Image URL is too long")
        String imageUrl,

        @Size(max = 255, message = "Alt text must be at most 255 characters")
        String altText,

        Integer displayOrder
) {
}
