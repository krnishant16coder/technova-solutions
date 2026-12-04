package com.company.agency.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;

import jakarta.servlet.http.Cookie;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    private static final String ADMIN_EMAIL = "admin@integration.test";
    private static final String ADMIN_PASSWORD = "Integration!Pass123";

    private static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:17-alpine")
                    .withDatabaseName("agency_test")
                    .withUsername("test")
                    .withPassword("test");

    static {
        POSTGRES.start();
    }

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
        registry.add("app.jwt.secret", () -> "integration-test-secret-with-at-least-32-bytes");
        registry.add("app.admin.email", () -> ADMIN_EMAIL);
        registry.add("app.admin.password", () -> ADMIN_PASSWORD);
        registry.add("app.admin.name", () -> "Integration Admin");
        registry.add("app.mail.enabled", () -> "false");
        registry.add("app.cookie.secure", () -> "false");
        registry.add("app.storage.local-dir", () -> "target/test-uploads");
    }

    @AfterAll
    static void stopContainer() {
        POSTGRES.stop();
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicServiceCatalogueIsSeeded() throws Exception {
        mockMvc.perform(get("/api/v1/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(10)))
                .andExpect(jsonPath("$.data[0].slug").value("web-development"));
    }

    @Test
    void publicSettingsExposeConfiguredBrand() throws Exception {
        mockMvc.perform(get("/api/v1/settings/public"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.companyName").value("TechNova Solutions"))
                .andExpect(jsonPath("$.data.socialLinks").isMap());
    }

    @Test
    void unknownServiceReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/v1/services/does-not-exist"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void inquiryValidationReturnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/v1/inquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors.fullName").exists())
                .andExpect(jsonPath("$.fieldErrors.consent").exists());
    }

    @Test
    void adminEndpointsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/admin/inquiries"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void inquiryIsStoredAndManagedThroughAdminApi() throws Exception {
        String servicesBody = mockMvc.perform(get("/api/v1/services"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String serviceId = JsonPath.read(servicesBody, "$.data[0].id");

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("fullName", "Integration Tester");
        payload.put("email", "Integration.Tester@Example.com");
        payload.put("phone", "+91 98765 43210");
        payload.put("company", "Testing Labs");
        payload.put("country", "India");
        payload.put("serviceIds", List.of(serviceId));
        payload.put("budgetCurrency", "USD");
        payload.put("budgetMin", 2000);
        payload.put("budgetMax", 8000);
        payload.put("projectDescription",
                "We need a production web application with authentication, reporting and audit trails.");
        payload.put("expectedTimeline", "2-3 months");
        payload.put("source", "WEBSITE");
        payload.put("consent", true);
        payload.put("formStartedAt", System.currentTimeMillis() - 5000);

        MvcResult submitted = mockMvc.perform(post("/api/v1/inquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.reference", startsWith("INQ-")))
                .andReturn();

        JsonNode submittedBody = objectMapper.readTree(submitted.getResponse().getContentAsString());
        String inquiryId = submittedBody.path("data").path("id").asText();
        String reference = submittedBody.path("data").path("reference").asText();

        String accessToken = login().path("data").path("accessToken").asText();

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalInquiries").value(1))
                .andExpect(jsonPath("$.data.recentInquiries[0].reference").value(reference))
                .andExpect(jsonPath("$.data.inquiriesByStatus.NEW").value(1));

        mockMvc.perform(get("/api/v1/admin/inquiries")
                        .param("q", reference)
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].email").value("integration.tester@example.com"));

        mockMvc.perform(patch("/api/v1/admin/inquiries/{id}/status", inquiryId)
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONTACTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONTACTED"));

        mockMvc.perform(patch("/api/v1/admin/inquiries/{id}/notes", inquiryId)
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"internalNotes\":\"Called the prospect and scheduled a discovery call.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.internalNotes")
                        .value("Called the prospect and scheduled a discovery call."));

        mockMvc.perform(delete("/api/v1/admin/inquiries/{id}", inquiryId)
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/admin/inquiries/{id}", inquiryId)
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void refreshCookieIsHttpOnlyAndRotationDetectsReuse() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + ADMIN_EMAIL + "\",\"password\":\"" + ADMIN_PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andExpect(cookie().httpOnly("technova_refresh", true))
                .andExpect(cookie().path("technova_refresh", "/api/v1/auth"))
                .andReturn();

        Cookie original = loginResult.getResponse().getCookie("technova_refresh");
        assertThat(original).isNotNull();

        MvcResult refreshed = mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("technova_refresh", original.getValue())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(cookie().httpOnly("technova_refresh", true))
                .andReturn();

        Cookie rotated = refreshed.getResponse().getCookie("technova_refresh");
        assertThat(rotated).isNotNull();
        assertThat(rotated.getValue()).isNotEqualTo(original.getValue());

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("technova_refresh", original.getValue())))
                .andExpect(status().isUnauthorized());
    }

    private JsonNode login() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + ADMIN_EMAIL + "\",\"password\":\"" + ADMIN_PASSWORD + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }
}
