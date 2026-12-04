package com.company.agency.common.util;

import com.company.agency.common.exception.BadRequestException;

import java.net.URI;
import java.net.URISyntaxException;

public final class UrlSanitizer {

    private UrlSanitizer() {
    }

    public static String externalUrl(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.length() > 2048) {
            throw new BadRequestException("URL is too long.");
        }
        try {
            URI uri = new URI(trimmed);
            String scheme = uri.getScheme();
            if (scheme == null || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))) {
                throw new BadRequestException("Only http and https URLs are allowed.");
            }
            if (uri.getHost() == null || uri.getHost().isBlank()) {
                throw new BadRequestException("Enter a valid absolute URL.");
            }
            return trimmed;
        } catch (URISyntaxException ex) {
            throw new BadRequestException("Enter a valid URL.");
        }
    }

    public static String imageUrl(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
            return trimmed;
        }
        return externalUrl(trimmed);
    }
}
