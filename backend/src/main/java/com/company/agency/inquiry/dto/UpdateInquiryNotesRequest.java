package com.company.agency.inquiry.dto;

import jakarta.validation.constraints.Size;

public record UpdateInquiryNotesRequest(
        @Size(max = 5000, message = "Internal notes must be at most 5000 characters")
        String internalNotes
) {
}
