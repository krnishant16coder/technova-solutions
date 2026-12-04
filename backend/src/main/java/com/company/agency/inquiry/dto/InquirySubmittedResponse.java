package com.company.agency.inquiry.dto;

import java.util.UUID;

public record InquirySubmittedResponse(
        UUID id,
        String reference,
        String message
) {
}
