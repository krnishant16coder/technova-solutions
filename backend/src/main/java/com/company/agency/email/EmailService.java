package com.company.agency.email;

import com.company.agency.config.AppProperties;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final AppProperties appProperties;

    public EmailService(JavaMailSender mailSender, AppProperties appProperties) {
        this.mailSender = mailSender;
        this.appProperties = appProperties;
    }

    public boolean isEnabled() {
        return appProperties.getMail().isEnabled();
    }

    /**
     * Sends an email and never throws into the caller. A failed notification must
     * not affect the already-committed business transaction.
     */
    public boolean send(String to, EmailContent content) {
        if (!isEnabled()) {
            log.debug("Email delivery is disabled; skipped '{}' to {}", content.subject(), to);
            return false;
        }
        if (to == null || to.isBlank()) {
            log.warn("Email delivery skipped because no recipient is configured for '{}'", content.subject());
            return false;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(appProperties.getMail().getFrom());
            helper.setTo(to.trim());
            helper.setSubject(content.subject());
            helper.setText(content.text(), content.html());
            mailSender.send(message);
            log.info("Email sent: '{}'", content.subject());
            return true;
        } catch (Exception ex) {
            log.error("Email delivery failed for '{}': {}", content.subject(), ex.getMessage());
            return false;
        }
    }
}
