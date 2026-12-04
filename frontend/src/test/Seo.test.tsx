import { describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { Seo } from "../components/Seo";

describe("Seo", () => {
  it("sets the document title, description, canonical and robots tags", async () => {
    render(<Seo title="About us" description="A description" path="/about" />);

    await waitFor(() => expect(document.title).toBe("About us"));
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("A description");
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      "https://technova.example/about",
    );
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("index, follow");
  });

  it("writes structured data and noindex directives", async () => {
    render(
      <Seo
        title="Private"
        path="/private"
        noindex
        jsonLd={{ "@context": "https://schema.org", "@type": "Organization", name: "Test" }}
      />,
    );

    await waitFor(() =>
      expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, nofollow"),
    );
    const script = document.getElementById("page-structured-data");
    expect(script).not.toBeNull();
    expect(JSON.parse(script!.textContent ?? "{}")).toMatchObject({ "@type": "Organization", name: "Test" });
  });
});
