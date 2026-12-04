import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ArticleContent } from "../components/public/ArticleContent";

describe("ArticleContent", () => {
  it("renders headings, paragraphs, lists and inline emphasis", () => {
    render(
      <ArticleContent
        content={"## Architecture\n\nA **clear** boundary matters.\n\n- First item\n- Second item\n\n> A quote\n\n```\nconst x = 1;\n```"}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Architecture" })).toBeInTheDocument();
    expect(screen.getByText("clear").tagName).toBe("STRONG");
    expect(screen.getByText("First item").tagName).toBe("LI");
    expect(screen.getByText("A quote").tagName).toBe("BLOCKQUOTE");
    expect(screen.getByText("const x = 1;")).toBeInTheDocument();
  });

  it("renders ordered lists", () => {
    render(<ArticleContent content={"1. Plan\n2. Build\n3. Ship"} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Plan");
  });

  it("does not interpret raw HTML", () => {
    const { container } = render(<ArticleContent content={"<script>alert(1)</script>"} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<script>alert(1)</script>");
  });
});
