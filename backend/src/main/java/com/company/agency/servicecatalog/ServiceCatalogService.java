package com.company.agency.servicecatalog;

import com.company.agency.common.exception.NotFoundException;
import com.company.agency.common.util.SlugUtil;
import com.company.agency.servicecatalog.dto.ServiceRequest;
import com.company.agency.servicecatalog.dto.ServiceResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ServiceCatalogService {

    private final ServiceOfferingRepository repository;

    public ServiceCatalogService(ServiceOfferingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> publicList() {
        return repository.findByPublishedTrueOrderByDisplayOrderAscTitleAsc()
                .stream().map(ServiceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ServiceResponse publicBySlug(String slug) {
        return repository.findBySlugAndPublishedTrue(slug)
                .map(ServiceResponse::from)
                .orElseThrow(() -> new NotFoundException("Service not found."));
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> adminList() {
        return repository.findAllByOrderByDisplayOrderAscTitleAsc()
                .stream().map(ServiceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ServiceResponse adminById(UUID id) {
        return ServiceResponse.from(find(id));
    }

    @Transactional
    public ServiceResponse create(ServiceRequest request) {
        ServiceOffering service = new ServiceOffering();
        apply(service, request, true);
        return ServiceResponse.from(repository.save(service));
    }

    @Transactional
    public ServiceResponse update(UUID id, ServiceRequest request) {
        ServiceOffering service = find(id);
        apply(service, request, false);
        return ServiceResponse.from(repository.save(service));
    }

    @Transactional
    public void delete(UUID id) {
        ServiceOffering service = find(id);
        repository.delete(service);
    }

    private ServiceOffering find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Service not found."));
    }

    private void apply(ServiceOffering service, ServiceRequest request, boolean creating) {
        service.setTitle(request.title().trim());
        String requestedSlug = request.slug() == null || request.slug().isBlank()
                ? request.title()
                : request.slug();
        String slug = SlugUtil.slugify(requestedSlug);
        boolean slugTaken = creating
                ? repository.existsBySlug(slug)
                : repository.existsBySlugAndIdNot(slug, service.getId());
        if (slugTaken) {
            slug = SlugUtil.uniqueSlug(slug, candidate -> creating
                    ? repository.existsBySlug(candidate)
                    : repository.existsBySlugAndIdNot(candidate, service.getId()));
        }
        service.setSlug(slug);
        service.setShortDescription(request.shortDescription().trim());
        service.setDescription(request.description().trim());
        service.setDetailedInformation(trimToNull(request.detailedInformation()));
        service.setIcon(trimToNull(request.icon()));
        service.setImageUrl(trimToNull(request.imageUrl()));
        service.setFeatures(cleanList(request.features()));
        service.setTechnologies(cleanList(request.technologies()));
        service.setBenefits(cleanList(request.benefits()));
        service.setSeoTitle(trimToNull(request.seoTitle()));
        service.setSeoDescription(trimToNull(request.seoDescription()));
        service.setCtaLabel(request.ctaLabel() == null || request.ctaLabel().isBlank()
                ? "Get a quote" : request.ctaLabel().trim());
        service.setCtaUrl(trimToNull(request.ctaUrl()));
        service.setPublished(request.published() != null && request.published());
        service.setDisplayOrder(request.displayOrder() == null ? 0 : request.displayOrder());
    }

    private List<String> cleanList(List<String> values) {
        if (values == null) {
            return List.of();
        }
        return values.stream()
                .filter(v -> v != null && !v.isBlank())
                .map(String::trim)
                .distinct()
                .limit(30)
                .toList();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
