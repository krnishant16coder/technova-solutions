package com.company.agency.testimonial;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import com.company.agency.testimonial.dto.TestimonialRequest;
import com.company.agency.testimonial.dto.TestimonialResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/testimonials")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Testimonials")
public class AdminTestimonialController {

    private final TestimonialService testimonialService;
    private final AuditService auditService;

    public AdminTestimonialController(TestimonialService testimonialService, AuditService auditService) {
        this.testimonialService = testimonialService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List all testimonials")
    public ApiResponse<List<TestimonialResponse>> list() {
        return ApiResponse.ok(testimonialService.adminList());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a testimonial")
    public ApiResponse<TestimonialResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(testimonialService.adminById(id));
    }

    @PostMapping
    @Operation(summary = "Create a testimonial")
    public ApiResponse<TestimonialResponse> create(@Valid @RequestBody TestimonialRequest request) {
        TestimonialResponse created = testimonialService.create(request);
        auditService.log("TESTIMONIAL_CREATED", "TESTIMONIAL", created.id().toString(),
                Map.of("client", created.clientName(), "published", created.published()));
        return ApiResponse.ok(created, "Testimonial created.");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a testimonial")
    public ApiResponse<TestimonialResponse> update(@PathVariable UUID id,
                                                    @Valid @RequestBody TestimonialRequest request) {
        TestimonialResponse updated = testimonialService.update(id, request);
        auditService.log("TESTIMONIAL_UPDATED", "TESTIMONIAL", id.toString(),
                Map.of("client", updated.clientName(), "published", updated.published()));
        return ApiResponse.ok(updated, "Testimonial updated.");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a testimonial")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        testimonialService.delete(id);
        auditService.log("TESTIMONIAL_DELETED", "TESTIMONIAL", id.toString(), Map.of());
        return ApiResponse.message("Testimonial deleted.");
    }
}
