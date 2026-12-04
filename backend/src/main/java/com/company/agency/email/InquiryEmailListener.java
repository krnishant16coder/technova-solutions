package com.company.agency.email;

import com.company.agency.config.AppProperties;
import com.company.agency.inquiry.Inquiry;
import com.company.agency.inquiry.InquiryCreatedEvent;
import com.company.agency.inquiry.InquiryRepository;
import com.company.agency.settings.SettingsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class InquiryEmailListener {

    private static final Logger log = LoggerFactory.getLogger(InquiryEmailListener.class);

    private final InquiryRepository inquiryRepository;
    private final SettingsService settingsService;
    private final EmailService emailService;
    private final EmailTemplates templates;
    private final AppProperties appProperties;

    public InquiryEmailListener(InquiryRepository inquiryRepository,
                                SettingsService settingsService,
                                EmailService emailService,
                                EmailTemplates templates,
                                AppProperties appProperties) {
        this.inquiryRepository = inquiryRepository;
        this.settingsService = settingsService;
        this.emailService = emailService;
        this.templates = templates;
        this.appProperties = appProperties;
    }

    @Async("mailTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public void onInquiryCreated(InquiryCreatedEvent event) {
        if (!emailService.isEnabled()) {
            log.info("Inquiry {} stored; email notifications are disabled.", event.reference());
            return;
        }
        inquiryRepository.findById(event.inquiryId()).ifPresent(inquiry -> {
            String brand = settingsService.companyName();
            String companyEmail = settingsService.companyEmail();
            String adminTo = appProperties.getMail().getAdminTo();
            if (adminTo == null || adminTo.isBlank()) {
                adminTo = companyEmail;
            }
            if (adminTo != null && !adminTo.isBlank()) {
                String adminUrl = appProperties.getFrontendUrl() + "/admin/inquiries/" + inquiry.getId();
                boolean sent = emailService.send(adminTo, templates.adminInquiry(inquiry, brand, adminUrl));
                if (!sent) {
                    log.warn("Admin notification for inquiry {} could not be delivered.", inquiry.getReference());
                }
            } else {
                log.warn("No admin notification recipient configured for inquiry {}.", inquiry.getReference());
            }

            if (inquiry.getEmail() != null && !inquiry.getEmail().isBlank()) {
                boolean sent = emailService.send(inquiry.getEmail(),
                        templates.customerConfirmation(inquiry, brand, companyEmail, companyPhone()));
                if (!sent) {
                    log.warn("Customer confirmation for inquiry {} could not be delivered.", inquiry.getReference());
                }
            }
        });
    }

    private String companyPhone() {
        // Kept in a separate lookup so a missing phone never blocks confirmation email.
        return "";
    }
}
