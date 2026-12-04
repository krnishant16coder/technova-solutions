import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ContactPage } from "../pages/public/ContactPage";
import { SettingsProvider } from "../context/SettingsContext";
import { ToastProvider } from "../context/ToastContext";
import { publicApi } from "../lib/publicApi";

vi.mock("../lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/api")>();
  return {
    ...actual,
    api: {
      get: vi.fn().mockResolvedValue({
        data: {
          data: {
            companyName: "Test Agency",
            legalName: "Test Agency",
            tagline: "",
            email: "",
            phone: "",
            whatsapp: "",
            address: "",
            logoUrl: "",
            faviconUrl: "",
            socialLinks: {},
            footerAbout: "",
            footerCopyright: "",
            seoDefaultTitle: "Test Agency",
            seoDefaultDescription: "",
            seoOgImageUrl: "",
            businessHours: "",
            legalLastUpdated: "",
          },
        },
      }),
      post: vi.fn(),
    },
  };
});

vi.mock("../lib/publicApi", () => ({
  publicApi: {
    services: vi.fn().mockResolvedValue([]),
    submitInquiry: vi.fn(),
  },
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <SettingsProvider>
          <ContactPage />
        </SettingsProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("ContactPage", () => {
  it("shows validation errors when submitted empty", async () => {
    renderPage();

    await waitFor(() => expect(screen.queryByText("Loading services…")).not.toBeInTheDocument());

    const submit = screen.getByRole("button", { name: /send inquiry/i });
    submit.click();

    await waitFor(() => {
      expect(screen.getByText("Enter your full name")).toBeInTheDocument();
      expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
      expect(screen.getByText("Select at least one service")).toBeInTheDocument();
      expect(screen.getByText("Please accept the privacy policy")).toBeInTheDocument();
    });

    expect(publicApi.submitInquiry).not.toHaveBeenCalled();
  });

  it("renders required form fields", async () => {
    renderPage();
    expect(await screen.findByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/country/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/project description/i)).toBeInTheDocument();
  });
});
