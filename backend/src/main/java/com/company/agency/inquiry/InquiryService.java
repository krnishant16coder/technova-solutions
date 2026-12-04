package com.company.agency.inquiry;

import com.company.agency.audit.AuditService;
import com.company.agency.common.PageResponse;
import com.company.agency.common.exception.BadRequestException;
import com.company.agency.common.exception.NotFoundException;
import com.company.agency.inquiry.dto.InquiryRequest;
import com.company.agency.inquiry.dto.InquiryResponse;
import com.company.agency.inquiry.dto.InquirySubmittedResponse;
import com.company.agency.security.RateLimitService;
import com.company.agency.servicecatalog.ServiceOffering;
import com.company.agency.servicecatalog.ServiceOfferingRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.Year;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class InquiryService {

    private final InquiryRepository repository;
    private final ServiceOfferingRepository serviceRepository;
    private final JdbcTemplate jdbcTemplate;
    private final ApplicationEventPublisher eventPublisher;
    private final RateLimitService rateLimitService;
    private final AuditService auditService;

    public InquiryService(InquiryRepository repository,
                          ServiceOfferingRepository serviceRepository,
                          JdbcTemplate jdbcTemplate,
                          ApplicationEventPublisher eventPublisher,
                          RateLimitService rateLimitService,
                          AuditService auditService) {
        this.repository = repository;
        this.serviceRepository = serviceRepository;
        this.jdbcTemplate = jdbcTemplate;
        this.eventPublisher = eventPublisher;
        this.rateLimitService = rateLimitService;
        this.auditService = auditService;
    }

    @Transactional
    public InquirySubmittedResponse submit(InquiryRequest request, String ipAddress) {
        if (request.website() != null && !request.website().isBlank()) {
            throw new BadRequestException("The submission could not be accepted.");
        }
        long now = System.currentTimeMillis();
        if (request.formStartedAt() != null) {
            long elapsed = now - request.formStartedAt();
            if (elapsed < 2_500 || elapsed > Duration.ofDays(2).toMillis()) {
                throw new BadRequestException("The form was submitted too quickly. Please try again.");
            }
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        rateLimitService.check("inquiry:ip:" + safeKey(ipAddress), 5, Duration.ofHours(1));
        rateLimitService.check("inquiry:email:" + email, 3, Duration.ofDays(1));

        List<UUID> requestedIds = request.serviceIds() == null
                ? List.of()
                : request.serviceIds().stream().filter(Objects::nonNull).distinct().toList();
        if (requestedIds.isEmpty()) {
            throw new BadRequestException("Select at least one service.");
        }
        List<ServiceOffering> services = serviceRepository.findByIdIn(requestedIds);
        if (services.size() != requestedIds.size() || services.stream().anyMatch(s -> !s.isPublished())) {
            throw new BadRequestException("One or more selected services are no longer available.");
        }
        Map<UUID, ServiceOffering> serviceById = services.stream()
                .collect(Collectors.toMap(ServiceOffering::getId, Function.identity()));

        if (request.budgetMin() != null && request.budgetMax() != null
                && request.budgetMax().compareTo(request.budgetMin()) < 0) {
            throw new BadRequestException("Maximum budget must be greater than or equal to minimum budget.");
        }

        Inquiry inquiry = new Inquiry();
        inquiry.setReference(nextReference());
        inquiry.setFullName(request.fullName().trim());
        inquiry.setEmail(email);
        inquiry.setPhone(request.phone().trim());
        inquiry.setCompany(trimToNull(request.company()));
        inquiry.setCountry(request.country().trim());
        inquiry.setCurrency(request.budgetCurrency());
        inquiry.setBudgetMin(normalizeAmount(request.budgetMin()));
        inquiry.setBudgetMax(normalizeAmount(request.budgetMax()));
        inquiry.setProjectDescription(request.projectDescription().trim());
        inquiry.setExpectedTimeline(request.expectedTimeline().trim());
        inquiry.setStatus(InquiryStatus.NEW);
        inquiry.setSource(request.source() == null ? InquirySource.WEBSITE : InquirySource.valueOf(request.source()));
        inquiry.setIpAddress(ipAddress == null ? null : truncate(ipAddress, 64));

        for (UUID serviceId : requestedIds) {
            ServiceOffering service = serviceById.get(serviceId);
            InquiryServiceLink link = new InquiryServiceLink();
            link.setInquiry(inquiry);
            link.setServiceId(service.getId());
            link.setServiceTitle(service.getTitle());
            inquiry.getServiceLinks().add(link);
        }

        Inquiry saved = repository.saveAndFlush(inquiry);
        eventPublisher.publishEvent(new InquiryCreatedEvent(saved.getId(), saved.getReference()));
        auditService.logAnonymous("INQUIRY_CREATED", "INQUIRY", saved.getId().toString(),
                Map.of("reference", saved.getReference(), "source", saved.getSource().name()));

        return new InquirySubmittedResponse(
                saved.getId(),
                saved.getReference(),
                "Thank you. Your inquiry has been received. Our team will review it and respond using the contact details you provided."
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<InquiryResponse> adminList(int page, int size, String query, InquiryStatus status,
                                                   LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("The start date cannot be after the end date.");
        }
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Order.desc("createdAt")));

        Specification<Inquiry> specification = (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (query != null && !query.isBlank()) {
                String like = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("reference")), like),
                        cb.like(cb.lower(root.get("fullName")), like),
                        cb.like(cb.lower(root.get("email")), like),
                        cb.like(cb.lower(root.get("company")), like)
                ));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"),
                        from.atStartOfDay(ZoneOffset.UTC).toInstant()));
            }
            if (to != null) {
                predicates.add(cb.lessThan(root.get("createdAt"),
                        to.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Inquiry> result = repository.findAll(specification, pageable);
        return PageResponse.from(result, InquiryResponse::from);
    }

    @Transactional(readOnly = true)
    public InquiryResponse adminById(UUID id) {
        return InquiryResponse.from(find(id));
    }

    @Transactional
    public InquiryResponse updateStatus(UUID id, InquiryStatus status) {
        Inquiry inquiry = find(id);
        inquiry.setStatus(status);
        return InquiryResponse.from(repository.save(inquiry));
    }

    @Transactional
    public InquiryResponse updateNotes(UUID id, String notes) {
        Inquiry inquiry = find(id);
        inquiry.setInternalNotes(trimToNull(notes));
        return InquiryResponse.from(repository.save(inquiry));
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(find(id));
    }

    @Transactional(readOnly = true)
    public Map<String, Long> statusCounts() {
        Map<InquiryStatus, Long> counts = new EnumMap<>(InquiryStatus.class);
        for (InquiryStatus status : InquiryStatus.values()) {
            counts.put(status, 0L);
        }
        for (Object[] row : repository.countGroupedByStatus()) {
            counts.put((InquiryStatus) row[0], (Long) row[1]);
        }
        Map<String, Long> result = new LinkedHashMap<>();
        counts.forEach((status, count) -> result.put(status.name(), count));
        return result;
    }

    @Transactional(readOnly = true)
    public long countNew() {
        return repository.countByStatus(InquiryStatus.NEW);
    }

    private Inquiry find(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Inquiry not found."));
    }

    private String nextReference() {
        Long sequence = jdbcTemplate.queryForObject("select nextval('inquiry_reference_seq')", Long.class);
        long value = sequence == null ? System.currentTimeMillis() % 1_000_000 : sequence;
        return "INQ-" + Year.now(ZoneOffset.UTC).getValue() + "-" + String.format("%06d", value);
    }

    private BigDecimal normalizeAmount(BigDecimal value) {
        return value == null ? null : value.stripTrailingZeros();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String safeKey(String value) {
        return value == null || value.isBlank() ? "unknown" : value;
    }

    private String truncate(String value, int max) {
        return value.length() <= max ? value : value.substring(0, max);
    }
}
