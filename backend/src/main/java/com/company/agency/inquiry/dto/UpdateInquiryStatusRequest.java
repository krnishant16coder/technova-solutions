package com.company.agency.inquiry.dto;

import com.company.agency.inquiry.InquiryStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateInquiryStatusRequest(
        @NotNull(message = "Status is required")
        InquiryStatus status
) {
}
