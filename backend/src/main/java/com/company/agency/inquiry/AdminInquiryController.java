package com.company.agency.inquiry;

import com.company.agency.audit.AuditService;
import com.company.agency.common.ApiResponse;
import com.company.agency.common.PageResponse;
import com.company.agency.inquiry.dto.InquiryResponse;
import com.company.agency.inquiry.dto.UpdateInquiryNotesRequest;
import com.company.agency.inquiry.dto.UpdateInquiryStatusRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/inquiries")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin - Inquiries")
public class AdminInquiryController {

    private final InquiryService inquiryService;
    private final AuditService auditService;

    public AdminInquiryController(InquiryService inquiryService, AuditService auditService) {
        this.inquiryService = inquiryService;
        this.auditService = auditService;
    }

    @GetMapping
    @Operation(summary = "List and search inquiries")
    public ApiResponse<PageResponse<InquiryResponse>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) InquiryStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ApiResponse.ok(inquiryService.adminList(page, size, q, status, from, to));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an inquiry")
    public ApiResponse<InquiryResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(inquiryService.adminById(id));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update an inquiry status")
    public ApiResponse<InquiryResponse> updateStatus(@PathVariable UUID id,
                                                      @Valid @RequestBody UpdateInquiryStatusRequest request) {
        InquiryResponse updated = inquiryService.updateStatus(id, request.status());
        auditService.log("INQUIRY_STATUS_CHANGED", "INQUIRY", id.toString(),
                Map.of("status", request.status().name(), "reference", updated.reference()));
        return ApiResponse.ok(updated, "Inquiry status updated.");
    }

    @PatchMapping("/{id}/notes")
    @Operation(summary = "Update internal notes")
    public ApiResponse<InquiryResponse> updateNotes(@PathVariable UUID id,
                                                     @Valid @RequestBody UpdateInquiryNotesRequest request) {
        InquiryResponse updated = inquiryService.updateNotes(id, request.internalNotes());
        auditService.log("INQUIRY_NOTES_UPDATED", "INQUIRY", id.toString(),
                Map.of("reference", updated.reference()));
        return ApiResponse.ok(updated, "Internal notes saved.");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Delete an inquiry (SUPER_ADMIN only)")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        inquiryService.delete(id);
        auditService.log("INQUIRY_DELETED", "INQUIRY", id.toString(), Map.of());
        return ApiResponse.message("Inquiry deleted.");
    }
}
