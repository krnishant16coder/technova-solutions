package com.company.agency.inquiry;

import java.util.UUID;

public record InquiryCreatedEvent(UUID inquiryId, String reference) {
}
