package com.company.agency.email;

import com.company.agency.common.web.HtmlUtils;
import com.company.agency.inquiry.Inquiry;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.stream.Collectors;

@Component
public class EmailTemplates {

    public EmailContent adminInquiry(Inquiry inquiry, String brandName, String adminUrl) {
        String services = inquiry.getServiceLinks().stream()
                .map(link -> link.getServiceTitle())
                .collect(Collectors.joining(", "));
        String budget = budget(inquiry);
        String subject = "New project inquiry " + inquiry.getReference() + " - " + brandName;
        String text = """
                A new project inquiry has been received.

                Reference: %s
                Name: %s
                Email: %s
                Phone: %s
                Company: %s
                Country: %s
                Services: %s
                Budget: %s
                Expected timeline: %s

                Project description:
                %s

                Open the admin dashboard: %s
                """.formatted(
                inquiry.getReference(), inquiry.getFullName(), inquiry.getEmail(), inquiry.getPhone(),
                valueOr(inquiry.getCompany(), "Not provided"), inquiry.getCountry(), services, budget,
                inquiry.getExpectedTimeline(), inquiry.getProjectDescription(), adminUrl);

        String html = """
                <!doctype html>
                <html lang="en"><body style="margin:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
                <div style="max-width:640px;margin:0 auto;padding:24px;">
                  <div style="background:#09090F;color:#F8FAFC;padding:24px;border-radius:12px 12px 0 0;">
                    <h1 style="margin:0;font-size:20px;">New project inquiry</h1>
                    <p style="margin:6px 0 0;color:#A78BFA;font-size:14px;">%s &middot; %s</p>
                  </div>
                  <div style="background:#ffffff;padding:24px;border-radius:0 0 12px 12px;">
                    <table style="width:100%%;border-collapse:collapse;font-size:14px;">
                      %s
                    </table>
                    <h2 style="font-size:15px;margin:24px 0 8px;">Project description</h2>
                    <p style="white-space:pre-wrap;line-height:1.6;font-size:14px;margin:0;">%s</p>
                    <p style="margin:24px 0 0;">
                      <a href="%s" style="background:#7C3AED;color:#ffffff;padding:11px 18px;border-radius:8px;text-decoration:none;font-size:14px;">Open inquiry in dashboard</a>
                    </p>
                  </div>
                </div></body></html>
                """.formatted(
                HtmlUtils.escape(brandName), HtmlUtils.escape(inquiry.getReference()),
                row("Reference", inquiry.getReference()) + row("Name", inquiry.getFullName())
                        + row("Email", inquiry.getEmail()) + row("Phone", inquiry.getPhone())
                        + row("Company", valueOr(inquiry.getCompany(), "Not provided"))
                        + row("Country", inquiry.getCountry()) + row("Services", services)
                        + row("Budget", budget) + row("Timeline", inquiry.getExpectedTimeline()),
                HtmlUtils.escape(inquiry.getProjectDescription()),
                HtmlUtils.escape(adminUrl));

        return new EmailContent(subject, text, html);
    }

    public EmailContent customerConfirmation(Inquiry inquiry, String brandName, String companyEmail,
                                             String companyPhone) {
        String subject = "We received your inquiry " + inquiry.getReference() + " - " + brandName;
        String contactLine = companyEmail == null || companyEmail.isBlank()
                ? ""
                : "You can reach us at " + companyEmail + (companyPhone == null || companyPhone.isBlank() ? "" : " or " + companyPhone) + ".";
        String text = """
                Hello %s,

                Thank you for contacting %s. We have received your project inquiry and our team will review it shortly.

                Your reference: %s

                Summary:
                %s

                %s

                Please keep this reference for future correspondence.

                Regards,
                %s
                """.formatted(inquiry.getFullName(), brandName, inquiry.getReference(),
                inquiry.getProjectDescription(), contactLine, brandName);

        String html = """
                <!doctype html>
                <html lang="en"><body style="margin:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
                <div style="max-width:640px;margin:0 auto;padding:24px;">
                  <div style="background:#09090F;color:#F8FAFC;padding:24px;border-radius:12px 12px 0 0;">
                    <h1 style="margin:0;font-size:20px;">%s</h1>
                    <p style="margin:6px 0 0;color:#A78BFA;font-size:14px;">Project inquiry received</p>
                  </div>
                  <div style="background:#ffffff;padding:24px;border-radius:0 0 12px 12px;line-height:1.6;font-size:14px;">
                    <p>Hello %s,</p>
                    <p>Thank you for contacting us. We have received your project inquiry and our team will review it shortly.</p>
                    <p style="padding:12px 16px;background:#f4f0ff;border-left:3px solid #7C3AED;margin:20px 0;">
                      <strong>Your reference:</strong> %s
                    </p>
                    <h2 style="font-size:15px;margin:24px 0 8px;">Your message</h2>
                    <p style="white-space:pre-wrap;">%s</p>
                    <p>%s</p>
                    <p>Please keep this reference for future correspondence.</p>
                    <p style="margin-top:24px;">Regards,<br>%s</p>
                  </div>
                </div></body></html>
                """.formatted(HtmlUtils.escape(brandName), HtmlUtils.escape(inquiry.getFullName()),
                HtmlUtils.escape(inquiry.getReference()), HtmlUtils.escape(inquiry.getProjectDescription()),
                HtmlUtils.escape(contactLine), HtmlUtils.escape(brandName));

        return new EmailContent(subject, text, html);
    }

    private String row(String label, String value) {
        return "<tr><td style=\"padding:7px 12px 7px 0;color:#6b7280;vertical-align:top;\">"
                + HtmlUtils.escape(label) + "</td><td style=\"padding:7px 0;font-weight:600;\">"
                + HtmlUtils.escape(valueOr(value, "Not provided")) + "</td></tr>";
    }

    private String budget(Inquiry inquiry) {
        BigDecimal min = inquiry.getBudgetMin();
        BigDecimal max = inquiry.getBudgetMax();
        if (min == null && max == null) {
            return "Not specified";
        }
        if (min != null && max != null) {
            return inquiry.getCurrency() + " " + min.toPlainString() + " - " + max.toPlainString();
        }
        return inquiry.getCurrency() + " " + (min != null ? "from " + min.toPlainString() : "up to " + max.toPlainString());
    }

    private String valueOr(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
