package com.company.agency.inquiry;

import com.company.agency.audit.AuditService;
import com.company.agency.common.exception.BadRequestException;
import com.company.agency.inquiry.dto.InquiryRequest;
import com.company.agency.inquiry.dto.InquirySubmittedResponse;
import com.company.agency.security.RateLimitService;
import com.company.agency.servicecatalog.ServiceOffering;
import com.company.agency.servicecatalog.ServiceOfferingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.Year;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class InquiryServiceTest {

    @Mock
    private InquiryRepository repository;

    @Mock
    private ServiceOfferingRepository serviceRepository;

    @Mock
    private JdbcTemplate jdbcTemplate;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private RateLimitService rateLimitService;

    @Mock
    private AuditService auditService;

    private InquiryService service;
    private final UUID serviceId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        service = new InquiryService(repository, serviceRepository, jdbcTemplate,
                eventPublisher, rateLimitService, auditService);
    }

    @Test
    void storesInquiryAndPublishesEvent() {
        ServiceOffering offering = new ServiceOffering();
        offering.setId(serviceId);
        offering.setTitle("Web Development");
        offering.setPublished(true);
        when(serviceRepository.findByIdIn(List.of(serviceId))).thenReturn(List.of(offering));
        when(jdbcTemplate.queryForObject(anyString(), eq(Long.class))).thenReturn(1001L);
        when(repository.saveAndFlush(any(Inquiry.class))).thenAnswer(invocation -> {
            Inquiry inquiry = invocation.getArgument(0);
            inquiry.setId(UUID.randomUUID());
            inquiry.setCreatedAt(Instant.now());
            return inquiry;
        });

        InquirySubmittedResponse response = service.submit(validRequest(), "127.0.0.1");

        assertThat(response.reference())
                .isEqualTo("INQ-" + Year.now(ZoneOffset.UTC).getValue() + "-001001");
        assertThat(response.id()).isNotNull();

        ArgumentCaptor<Inquiry> captor = ArgumentCaptor.forClass(Inquiry.class);
        verify(repository).saveAndFlush(captor.capture());
        Inquiry saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("jane.doe@example.com");
        assertThat(saved.getFullName()).isEqualTo("Jane Doe");
        assertThat(saved.getCompany()).isEqualTo("Acme");
        assertThat(saved.getServiceLinks()).hasSize(1);
        assertThat(saved.getServiceLinks().get(0).getServiceTitle()).isEqualTo("Web Development");
        assertThat(saved.getStatus()).isEqualTo(InquiryStatus.NEW);

        verify(eventPublisher).publishEvent(any(InquiryCreatedEvent.class));
        verify(rateLimitService).check("inquiry:ip:127.0.0.1", 5, Duration.ofHours(1));
        verify(rateLimitService).check("inquiry:email:jane.doe@example.com", 3, Duration.ofDays(1));
        verify(auditService).logAnonymous(eq("INQUIRY_CREATED"), eq("INQUIRY"), anyString(), anyMap());
    }

    @Test
    void rejectsHoneypotSubmission() {
        InquiryRequest request = requestWithWebsite("https://spam.example");

        assertThatThrownBy(() -> service.submit(request, "127.0.0.1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("could not be accepted");

        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void rejectsFormSubmittedTooQuickly() {
        InquiryRequest request = requestWithStartedAt(System.currentTimeMillis() - 500);

        assertThatThrownBy(() -> service.submit(request, "127.0.0.1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("too quickly");
    }

    @Test
    void rejectsRequestWithoutServices() {
        InquiryRequest request = new InquiryRequest(
                "Jane Doe", "jane.doe@example.com", "+91 98765 43210", "Acme", "India",
                List.of(), "USD", new BigDecimal("1000"), new BigDecimal("5000"),
                "We need a customer portal with secure login and reporting.",
                "2-3 months", "WEBSITE", true, null, System.currentTimeMillis() - 5000);

        assertThatThrownBy(() -> service.submit(request, "127.0.0.1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("at least one service");
    }

    @Test
    void rejectsUnpublishedService() {
        ServiceOffering offering = new ServiceOffering();
        offering.setId(serviceId);
        offering.setTitle("Retired service");
        offering.setPublished(false);
        when(serviceRepository.findByIdIn(List.of(serviceId))).thenReturn(List.of(offering));

        assertThatThrownBy(() -> service.submit(validRequest(), "127.0.0.1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("no longer available");
    }

    @Test
    void rejectsInvalidBudgetRange() {
        ServiceOffering offering = new ServiceOffering();
        offering.setId(serviceId);
        offering.setTitle("Web Development");
        offering.setPublished(true);
        when(serviceRepository.findByIdIn(List.of(serviceId))).thenReturn(List.of(offering));

        InquiryRequest request = new InquiryRequest(
                "Jane Doe", "jane.doe@example.com", "+91 98765 43210", "Acme", "India",
                List.of(serviceId), "USD", new BigDecimal("9000"), new BigDecimal("1000"),
                "We need a customer portal with secure login and reporting.",
                "2-3 months", "WEBSITE", true, null, System.currentTimeMillis() - 5000);

        assertThatThrownBy(() -> service.submit(request, "127.0.0.1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Maximum budget");
    }

    private InquiryRequest validRequest() {
        return new InquiryRequest(
                "  Jane Doe  ",
                "  Jane.Doe@Example.com ",
                "+91 98765 43210",
                "  Acme  ",
                "India",
                List.of(serviceId),
                "USD",
                new BigDecimal("1000"),
                new BigDecimal("5000"),
                "We need a customer portal with secure login and reporting.",
                "2-3 months",
                "WEBSITE",
                true,
                null,
                System.currentTimeMillis() - 5000
        );
    }

    private InquiryRequest requestWithWebsite(String website) {
        return new InquiryRequest(
                "Jane Doe", "jane.doe@example.com", "+91 98765 43210", "Acme", "India",
                List.of(serviceId), "USD", new BigDecimal("1000"), new BigDecimal("5000"),
                "We need a customer portal with secure login and reporting.",
                "2-3 months", "WEBSITE", true, website, System.currentTimeMillis() - 5000);
    }

    private InquiryRequest requestWithStartedAt(long startedAt) {
        return new InquiryRequest(
                "Jane Doe", "jane.doe@example.com", "+91 98765 43210", "Acme", "India",
                List.of(serviceId), "USD", new BigDecimal("1000"), new BigDecimal("5000"),
                "We need a customer portal with secure login and reporting.",
                "2-3 months", "WEBSITE", true, null, startedAt);
    }
}
