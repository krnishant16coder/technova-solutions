package com.company.agency.inquiry.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record InquiryRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255, message = "Email is too long")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+()\\-\\s0-9]{6,40}$", message = "Enter a valid phone number")
        String phone,

        @Size(max = 180, message = "Company name must be at most 180 characters")
        String company,

        @NotBlank(message = "Country is required")
        @Size(max = 100, message = "Country must be at most 100 characters")
        String country,

        @Size(max = 10, message = "Select at most 10 services")
        List<UUID> serviceIds,

        @NotBlank(message = "Budget currency is required")
        @Pattern(regexp = "INR|USD|EUR|GBP|AUD|CAD|SGD|AED", message = "Unsupported currency")
        String budgetCurrency,

        @DecimalMin(value = "0.0", message = "Budget cannot be negative")
        @Digits(integer = 12, fraction = 2, message = "Budget has too many digits")
        BigDecimal budgetMin,

        @DecimalMin(value = "0.0", message = "Budget cannot be negative")
        @Digits(integer = 12, fraction = 2, message = "Budget has too many digits")
        BigDecimal budgetMax,

        @NotBlank(message = "Project description is required")
        @Size(min = 30, max = 5000, message = "Project description must be between 30 and 5000 characters")
        String projectDescription,

        @NotBlank(message = "Expected timeline is required")
        @Size(max = 100, message = "Timeline must be at most 100 characters")
        String expectedTimeline,

        @Pattern(regexp = "WEBSITE|CONTACT|REFERRAL|OTHER", message = "Unsupported inquiry source")
        String source,

        @NotNull(message = "Please accept the privacy policy")
        @AssertTrue(message = "Please accept the privacy policy")
        Boolean consent,

        @Size(max = 200, message = "Invalid submission")
        String website,

        Long formStartedAt
) {
}
