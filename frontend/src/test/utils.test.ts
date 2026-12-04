import { describe, expect, it } from "vitest";
import { formatBudget, formatMoney, initials, listToText, splitList, truncate } from "../lib/utils";

describe("utils", () => {
  it("formats budget ranges", () => {
    expect(formatBudget(null, null, "USD")).toBe("Not specified");
    expect(formatBudget(1000, 2000, "USD")).toContain("1,000");
    expect(formatBudget(1000, null, "USD")).toContain("From");
    expect(formatBudget(null, 2000, "USD")).toContain("Up to");
  });

  it("formats money safely", () => {
    expect(formatMoney(1234, "USD")).toContain("1,234");
    expect(formatMoney(null, "USD")).toBe("");
    expect(formatMoney(10, "INVALID")).toBe("INVALID 10");
  });

  it("splits and joins lists", () => {
    expect(splitList("One, Two\nThree\n\n Four ")).toEqual(["One", "Two", "Three", "Four"]);
    expect(listToText(["A", "B"])).toBe("A\nB");
  });

  it("builds initials and truncates", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("Prince")).toBe("P");
    expect(truncate("abcdef", 4)).toBe("abc…");
    expect(truncate("abc", 10)).toBe("abc");
  });
});
