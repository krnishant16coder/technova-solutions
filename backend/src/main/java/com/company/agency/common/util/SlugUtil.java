package com.company.agency.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

public final class SlugUtil {

    private static final Pattern NON_SLUG = Pattern.compile("[^a-z0-9]+");
    private static final Pattern EDGE_HYPHENS = Pattern.compile("(^-+|-+$)");

    private SlugUtil() {
    }

    public static String slugify(String input) {
        if (input == null || input.isBlank()) {
            return "item-" + UUID.randomUUID().toString().substring(0, 8);
        }
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .trim();
        String slug = NON_SLUG.matcher(normalized).replaceAll("-");
        slug = EDGE_HYPHENS.matcher(slug).replaceAll("");
        if (slug.length() > 150) {
            slug = EDGE_HYPHENS.matcher(slug.substring(0, 150)).replaceAll("");
        }
        return slug.isBlank() ? "item-" + UUID.randomUUID().toString().substring(0, 8) : slug;
    }

    public static String uniqueSlug(String base, java.util.function.Predicate<String> exists) {
        String slug = slugify(base);
        if (!exists.test(slug)) {
            return slug;
        }
        for (int i = 2; i < 500; i++) {
            String candidate = slug + "-" + i;
            if (!exists.test(candidate)) {
                return candidate;
            }
        }
        return slug + "-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
