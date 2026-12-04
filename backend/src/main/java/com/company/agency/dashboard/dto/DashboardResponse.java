package com.company.agency.dashboard.dto;

import com.company.agency.inquiry.Inquiry;
import com.company.agency.inquiry.InquiryStatus;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record DashboardResponse(
        long totalInquiries,
        long newInquiries,
        long inquiriesLast7Days,
        long totalProjects,
        long publishedProjects,
        long totalServices,
        long publishedServices,
        long totalBlogPosts,
        long publishedBlogPosts,
        long totalTestimonials,
        long publishedTestimonials,
        Map<String, Long> inquiriesByStatus,
        List<RecentInquiry> recentInquiries
) {
    public record RecentInquiry(
            UUID id,
            String reference,
            String fullName,
            String email,
            String company,
            String country,
            InquiryStatus status,
            Instant createdAt
    ) {
        public static RecentInquiry from(Inquiry inquiry) {
            return new RecentInquiry(
                    inquiry.getId(),
                    inquiry.getReference(),
                    inquiry.getFullName(),
                    inquiry.getEmail(),
                    inquiry.getCompany(),
                    inquiry.getCountry(),
                    inquiry.getStatus(),
                    inquiry.getCreatedAt()
            );
        }
    }
}
