package com.company.agency.testimonial;

import com.company.agency.common.exception.NotFoundException;
import com.company.agency.common.util.UrlSanitizer;
import com.company.agency.testimonial.dto.TestimonialRequest;
import com.company.agency.testimonial.dto.TestimonialResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class TestimonialService {

    private final TestimonialRepository repository;

    public TestimonialService(TestimonialRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TestimonialResponse> publicList() {
        return repository.findByPublishedTrueOrderByDisplayOrderAscCreatedAtDesc()
                .stream().map(TestimonialResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TestimonialResponse> adminList() {
        return repository.findAllByOrderByDisplayOrderAscCreatedAtDesc()
                .stream().map(TestimonialResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TestimonialResponse adminById(UUID id) {
        return TestimonialResponse.from(find(id));
    }

    @Transactional
    public TestimonialResponse create(TestimonialRequest request) {
        Testimonial testimonial = new Testimonial();
        apply(testimonial, request);
        return TestimonialResponse.from(repository.save(testimonial));
    }

    @Transactional
    public TestimonialResponse update(UUID id, TestimonialRequest request) {
        Testimonial testimonial = find(id);
        apply(testimonial, request);
        return TestimonialResponse.from(repository.save(testimonial));
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(find(id));
    }

    private Testimonial find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Testimonial not found."));
    }

    private void apply(Testimonial testimonial, TestimonialRequest request) {
        testimonial.setClientName(request.clientName().trim());
        testimonial.setClientRole(trimToNull(request.clientRole()));
        testimonial.setClientCompany(trimToNull(request.clientCompany()));
        testimonial.setContent(request.content().trim());
        testimonial.setRating(request.rating() == null ? null : request.rating().shortValue());
        testimonial.setAvatarUrl(UrlSanitizer.imageUrl(request.avatarUrl()));
        testimonial.setPublished(request.published() != null && request.published());
        testimonial.setDisplayOrder(request.displayOrder() == null ? 0 : request.displayOrder());
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
