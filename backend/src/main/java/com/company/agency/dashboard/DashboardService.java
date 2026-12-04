package com.company.agency.dashboard;

import com.company.agency.blog.BlogPostRepository;
import com.company.agency.blog.BlogStatus;
import com.company.agency.dashboard.dto.DashboardResponse;
import com.company.agency.inquiry.InquiryRepository;
import com.company.agency.inquiry.InquiryService;
import com.company.agency.portfolio.ProjectRepository;
import com.company.agency.servicecatalog.ServiceOfferingRepository;
import com.company.agency.testimonial.TestimonialRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class DashboardService {

    private final InquiryRepository inquiryRepository;
    private final InquiryService inquiryService;
    private final ProjectRepository projectRepository;
    private final ServiceOfferingRepository serviceRepository;
    private final BlogPostRepository blogPostRepository;
    private final TestimonialRepository testimonialRepository;

    public DashboardService(InquiryRepository inquiryRepository,
                            InquiryService inquiryService,
                            ProjectRepository projectRepository,
                            ServiceOfferingRepository serviceRepository,
                            BlogPostRepository blogPostRepository,
                            TestimonialRepository testimonialRepository) {
        this.inquiryRepository = inquiryRepository;
        this.inquiryService = inquiryService;
        this.projectRepository = projectRepository;
        this.serviceRepository = serviceRepository;
        this.blogPostRepository = blogPostRepository;
        this.testimonialRepository = testimonialRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse stats() {
        return new DashboardResponse(
                inquiryRepository.count(),
                inquiryService.countNew(),
                inquiryRepository.countByCreatedAtAfter(Instant.now().minus(7, ChronoUnit.DAYS)),
                projectRepository.count(),
                projectRepository.countByPublishedTrue(),
                serviceRepository.count(),
                serviceRepository.countByPublishedTrue(),
                blogPostRepository.count(),
                blogPostRepository.countByStatus(BlogStatus.PUBLISHED),
                testimonialRepository.count(),
                testimonialRepository.countByPublishedTrue(),
                inquiryService.statusCounts(),
                inquiryRepository.findTop5ByOrderByCreatedAtDesc()
                        .stream().map(DashboardResponse.RecentInquiry::from).toList()
        );
    }
}
