package com.company.agency.common.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class HtmlUtilsTest {

    @Test
    void escapesHtmlSpecialCharacters() {
        assertThat(HtmlUtils.escape("<script>alert(\"x & y\")</script>"))
                .isEqualTo("&lt;script&gt;alert(&quot;x &amp; y&quot;)&lt;/script&gt;");
    }

    @Test
    void escapesSingleQuotes() {
        assertThat(HtmlUtils.escape("O'Brien")).isEqualTo("O&#39;Brien");
    }

    @Test
    void returnsEmptyStringForNull() {
        assertThat(HtmlUtils.escape(null)).isEmpty();
    }
}
