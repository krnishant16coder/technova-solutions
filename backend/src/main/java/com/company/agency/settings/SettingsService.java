package com.company.agency.settings;

import com.company.agency.common.exception.BadRequestException;
import com.company.agency.common.util.UrlSanitizer;
import com.company.agency.settings.dto.PublicSettingsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@Service
public class SettingsService {

    public static final Set<String> ALLOWED_KEYS = Set.of(
            "company.name", "company.legalName", "company.tagline", "company.email", "company.phone",
            "company.whatsapp", "company.address", "company.logoUrl", "company.faviconUrl",
            "social.linkedin", "social.github", "social.twitter", "social.instagram", "social.youtube",
            "footer.about", "footer.copyright",
            "seo.defaultTitle", "seo.defaultDescription", "seo.ogImageUrl",
            "contact.businessHours", "legal.lastUpdated"
    );

    private static final Set<String> IMAGE_KEYS = Set.of(
            "company.logoUrl", "company.faviconUrl", "seo.ogImageUrl"
    );
    private static final Set<String> SOCIAL_KEYS = Set.of(
            "social.linkedin", "social.github", "social.twitter", "social.instagram", "social.youtube"
    );
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final SiteSettingRepository repository;

    public SettingsService(SiteSettingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public Map<String, String> allSettings() {
        Map<String, String> settings = new LinkedHashMap<>();
        repository.findAll().stream()
                .sorted((a, b) -> a.getSettingKey().compareTo(b.getSettingKey()))
                .forEach(setting -> settings.put(setting.getSettingKey(), setting.getSettingValue() == null ? "" : setting.getSettingValue()));
        return settings;
    }

    @Transactional(readOnly = true)
    public PublicSettingsResponse publicSettings() {
        Map<String, String> s = allSettings();
        Map<String, String> socials = new LinkedHashMap<>();
        socials.put("linkedin", s.getOrDefault("social.linkedin", ""));
        socials.put("github", s.getOrDefault("social.github", ""));
        socials.put("twitter", s.getOrDefault("social.twitter", ""));
        socials.put("instagram", s.getOrDefault("social.instagram", ""));
        socials.put("youtube", s.getOrDefault("social.youtube", ""));
        return new PublicSettingsResponse(
                valueOr(s, "company.name", "TechNova Solutions"),
                valueOr(s, "company.legalName", valueOr(s, "company.name", "TechNova Solutions")),
                s.getOrDefault("company.tagline", ""),
                s.getOrDefault("company.email", ""),
                s.getOrDefault("company.phone", ""),
                s.getOrDefault("company.whatsapp", ""),
                s.getOrDefault("company.address", ""),
                s.getOrDefault("company.logoUrl", ""),
                s.getOrDefault("company.faviconUrl", ""),
                socials,
                s.getOrDefault("footer.about", ""),
                s.getOrDefault("footer.copyright", ""),
                valueOr(s, "seo.defaultTitle", "Software Development Agency"),
                s.getOrDefault("seo.defaultDescription", ""),
                s.getOrDefault("seo.ogImageUrl", ""),
                s.getOrDefault("contact.businessHours", ""),
                s.getOrDefault("legal.lastUpdated", "")
        );
    }

    @Transactional(readOnly = true)
    public String companyName() {
        return repository.findBySettingKey("company.name")
                .map(SiteSetting::getSettingValue)
                .filter(v -> v != null && !v.isBlank())
                .orElse("TechNova Solutions");
    }

    @Transactional(readOnly = true)
    public String companyEmail() {
        return repository.findBySettingKey("company.email")
                .map(SiteSetting::getSettingValue)
                .filter(v -> v != null && !v.isBlank())
                .orElse("");
    }

    @Transactional
    public Map<String, String> update(Map<String, String> updates) {
        if (updates == null) {
            throw new BadRequestException("Settings are required.");
        }
        for (Map.Entry<String, String> entry : updates.entrySet()) {
            String key = entry.getKey();
            if (!ALLOWED_KEYS.contains(key)) {
                throw new BadRequestException("Unknown setting: " + key);
            }
            String value = entry.getValue() == null ? "" : entry.getValue().trim();
            if (value.length() > 2000) {
                throw new BadRequestException("Setting value is too long: " + key);
            }
            if ("company.name".equals(key) && value.isBlank()) {
                throw new BadRequestException("Company name cannot be empty.");
            }
            if ("company.email".equals(key) && !value.isBlank() && !EMAIL.matcher(value).matches()) {
                throw new BadRequestException("Company email must be a valid email address.");
            }
            if (SOCIAL_KEYS.contains(key) && !value.isBlank()) {
                value = UrlSanitizer.externalUrl(value);
            }
            if (IMAGE_KEYS.contains(key) && !value.isBlank()) {
                value = UrlSanitizer.imageUrl(value);
            }
            SiteSetting setting = repository.findBySettingKey(key).orElseGet(() -> {
                SiteSetting created = new SiteSetting();
                created.setSettingKey(key);
                return created;
            });
            setting.setSettingValue(value);
            repository.save(setting);
        }
        return allSettings();
    }

    private String valueOr(Map<String, String> map, String key, String fallback) {
        String value = map.get(key);
        return value == null || value.isBlank() ? fallback : value;
    }
}
