package com.company.agency.inquiry.dto;

import com.company.agency.inquiry.Inquiry;
import com.company.agency.inquiry.InquiryServiceLink;
import com.company.agency.inquiry.InquirySource;
import com.company.agency.inquiry.InquiryStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record InquiryResponse(
        UUID id,
        String reference,
        String fullName,
        String email,
        String phone,
        String company,
        String country,
        String currency,
        BigDecimal budgetMin,
        BigDecimal budgetMax,
        String projectDescription,
        String expectedTimeline,
        InquiryStatus status,
        InquirySource source,
        String internalNotes,
        List<SelectedService> services,
        Instant createdAt,
        Instant updatedAt
) {
    public record SelectedService(UUID serviceId, String title) {
    }

    public static InquiryResponse from(Inquiry inquiry) {
        return new InquiryResponse(
                inquiry.getId(),
                inquiry.getReference(),
                inquiry.getFullName(),
                inquiry.getEmail(),
                inquiry.getPhone(),
                inquiry.getCompany(),
                inquiry.getCountry(),
                inquiry.getCurrency(),
                inquiry.getBudgetMin(),
                inquiry.getBudgetMax(),
                inquiry.getProjectDescription(),
                inquiry.getExpectedTimeline(),
                inquiry.getStatus(),
                inquiry.getSource(),
                inquiry.getInternalNotes(),
                inquiry.getServiceLinks().stream()
                        .map(link -> new SelectedService(link.getServiceId(), link.getServiceTitle()))
                        .toList(),
                inquiry.getCreatedAt(),
                inquiry.getUpdatedAt()
        );
    }
}
