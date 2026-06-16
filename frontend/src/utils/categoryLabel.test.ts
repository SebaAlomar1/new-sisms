import { describe, expect, it, vi } from "vitest";
import { categoryLabel } from "./categoryLabel";

describe("categoryLabel", () => {
  const t = vi.fn((key: string, opts?: { defaultValue?: string }) => opts?.defaultValue ?? key);

  it("returns dash for missing category", () => {
    expect(categoryLabel(null, "ar", t)).toBe("—");
  });

  it("returns Arabic name for ar locale", () => {
    expect(categoryLabel({ name: "قسم المياه" }, "ar", t)).toBe("قسم المياه");
  });

  it("uses translation for en locale", () => {
    t.mockImplementation((key: string) => (key === "categories.قسم المياه" ? "Water" : key));
    expect(categoryLabel({ name: "قسم المياه" }, "en", t)).toBe("Water");
  });
});
