package com.company.agency.settings.dto;

import java.util.Map;

public record PublicSettingsResponse(
        String companyName,
        String legalName,
        String tagline,
        String email,
        String phone,
        String whatsapp,
        String address,
        String logoUrl,
        String faviconUrl,
        Map<String, String> socialLinks,
        String footerAbout,
        String footerCopyright,
        String seoDefaultTitle,
        String seoDefaultDescription,
        String seoOgImageUrl,
        String businessHours,
        String legalLastUpdated
) {
}
