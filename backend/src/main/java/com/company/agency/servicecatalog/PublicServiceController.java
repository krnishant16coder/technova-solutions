package com.company.agency.servicecatalog;

import com.company.agency.common.ApiResponse;
import com.company.agency.servicecatalog.dto.ServiceResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/services")
@Tag(name = "Services", description = "Public service catalogue")
public class PublicServiceController {

    private final ServiceCatalogService serviceCatalogService;

    public PublicServiceController(ServiceCatalogService serviceCatalogService) {
        this.serviceCatalogService = serviceCatalogService;
    }

    @GetMapping
    @Operation(summary = "List published services")
    public ApiResponse<List<ServiceResponse>> list() {
        return ApiResponse.ok(serviceCatalogService.publicList());
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get a published service by slug")
    public ApiResponse<ServiceResponse> get(@PathVariable String slug) {
        return ApiResponse.ok(serviceCatalogService.publicBySlug(slug));
    }
}
