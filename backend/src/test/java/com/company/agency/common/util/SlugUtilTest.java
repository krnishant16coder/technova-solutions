package com.company.agency.common.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SlugUtilTest {

    @Test
    void slugifiesTextWithPunctuationAndWhitespace() {
        assertThat(SlugUtil.slugify("  Custom Software & AI!  ")).isEqualTo("custom-software-ai");
    }

    @Test
    void removesAccents() {
        assertThat(SlugUtil.slugify("Café Développement")).isEqualTo("cafe-developpement");
    }

    @Test
    void generatesFallbackForBlankInput() {
        assertThat(SlugUtil.slugify("   ")).startsWith("item-");
        assertThat(SlugUtil.slugify(null)).startsWith("item-");
    }

    @Test
    void uniqueSlugKeepsFreeSlug() {
        assertThat(SlugUtil.uniqueSlug("web-development", candidate -> false))
                .isEqualTo("web-development");
    }

    @Test
    void uniqueSlugAddsIncrementingSuffix() {
        assertThat(SlugUtil.uniqueSlug("web-development", candidate ->
                candidate.equals("web-development") || candidate.equals("web-development-2")))
                .isEqualTo("web-development-3");
    }
}
