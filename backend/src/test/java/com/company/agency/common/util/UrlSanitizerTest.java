package com.company.agency.common.util;

import com.company.agency.common.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class UrlSanitizerTest {

    @Test
    void acceptsAbsoluteHttpUrls() {
        assertThat(UrlSanitizer.externalUrl("https://example.com/work?id=1"))
                .isEqualTo("https://example.com/work?id=1");
    }

    @Test
    void trimsWhitespace() {
        assertThat(UrlSanitizer.externalUrl("  https://example.com  ")).isEqualTo("https://example.com");
    }

    @Test
    void rejectsJavascriptScheme() {
        assertThatThrownBy(() -> UrlSanitizer.externalUrl("javascript:alert(1)"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void rejectsRelativeUrlForExternalLinks() {
        assertThatThrownBy(() -> UrlSanitizer.externalUrl("/portfolio/item"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void acceptsRootRelativeImagePath() {
        assertThat(UrlSanitizer.imageUrl("/uploads/photo.webp")).isEqualTo("/uploads/photo.webp");
    }

    @Test
    void rejectsProtocolRelativeImagePath() {
        assertThatThrownBy(() -> UrlSanitizer.imageUrl("//evil.example/image.png"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void returnsNullForBlankValues() {
        assertThat(UrlSanitizer.externalUrl(" ")).isNull();
        assertThat(UrlSanitizer.imageUrl(null)).isNull();
    }
}
