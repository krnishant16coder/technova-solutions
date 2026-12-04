package com.company.agency.inquiry;

import com.company.agency.common.ApiResponse;
import com.company.agency.common.web.RequestUtils;
import com.company.agency.inquiry.dto.InquiryRequest;
import com.company.agency.inquiry.dto.InquirySubmittedResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/inquiries")
@Tag(name = "Inquiries", description = "Project inquiry and quotation requests")
public class PublicInquiryController {

    private final InquiryService inquiryService;

    public PublicInquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @PostMapping
    @Operation(summary = "Submit a project inquiry")
    public ResponseEntity<ApiResponse<InquirySubmittedResponse>> submit(
            @Valid @RequestBody InquiryRequest request,
            HttpServletRequest servletRequest) {
        InquirySubmittedResponse response = inquiryService.submit(request, RequestUtils.clientIp(servletRequest));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, response.message()));
    }
}
