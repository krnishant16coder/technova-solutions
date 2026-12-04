package com.company.agency.testimonial;

import com.company.agency.common.ApiResponse;
import com.company.agency.testimonial.dto.TestimonialResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/testimonials")
@Tag(name = "Testimonials", description = "Published client testimonials")
public class PublicTestimonialController {

    private final TestimonialService testimonialService;

    public PublicTestimonialController(TestimonialService testimonialService) {
        this.testimonialService = testimonialService;
    }

    @GetMapping
    @Operation(summary = "List published testimonials")
    public ApiResponse<List<TestimonialResponse>> list() {
        return ApiResponse.ok(testimonialService.publicList());
    }
}
