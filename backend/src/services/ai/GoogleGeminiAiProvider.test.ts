import { describe, expect, it } from "vitest";
import {
  normalizePriority,
  parseGeminiJsonText,
  resolveCategoryId,
} from "./GoogleGeminiAiProvider.js";

const categories = [
  { id: 1, name: "قسم المياه" },
  { id: 2, name: "قسم الكهرباء" },
  { id: 3, name: "قسم الحرائق" },
];

describe("GoogleGeminiAiProvider helpers", () => {
  it("resolves exact Arabic category name", () => {
    expect(resolveCategoryId("قسم الكهرباء", categories).id).toBe(2);
  });

  it("parses JSON priority and Arabic category", () => {
    const r = parseGeminiJsonText(
      JSON.stringify({
        categoryName: "قسم الحرائق",
        priority: "HIGH",
        confidence: 0.88,
        focusAreas: ["smoke from building"],
      }),
      categories
    );
    expect(r.predictedCategoryId).toBe(3);
    expect(r.suggestedPriority).toBe("HIGH");
    expect(r.confidenceScore).toBeCloseTo(0.88);
  });

  it("defaults invalid priority to MEDIUM", () => {
    expect(normalizePriority("urgent")).toBe("MEDIUM");
  });
});
