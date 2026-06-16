import { describe, expect, it } from "vitest";
import { EnhancedRuleBasedAiProvider } from "./EnhancedRuleBasedAiProvider.js";

const PUBLIC_CATEGORIES = [
  { id: 1, name: "قسم المياه" },
  { id: 2, name: "قسم الكهرباء" },
  { id: 3, name: "قسم الصحة والإسعاف" },
  { id: 4, name: "قسم الحرائق" },
  { id: 5, name: "قسم الطرق والمواصلات" },
  { id: 6, name: "قسم الاتصالات" },
  { id: 7, name: "قسم البيئة والتلوث" },
  { id: 8, name: "قسم الأمن والسلامة" },
  { id: 9, name: "قسم الطقس والكوارث الطبيعية" },
  { id: 10, name: "قسم الخدمات العامة" },
];

describe("EnhancedRuleBasedAiProvider", () => {
  it("classifies an Arabic electricity outage report as قسم الكهرباء with HIGH priority", async () => {
    const p = new EnhancedRuleBasedAiProvider();
    const r = await p.classify(
      {
        title: "انقطاع الكهرباء عن الحي",
        description: "انقطع التيار الكهربائي منذ ساعة وحالة طارئة في الشارع",
      },
      {
        categories: PUBLIC_CATEGORIES,
        duplicateCandidateId: null,
        suggestedKbId: null,
      }
    );
    expect(r.predictedCategoryId).toBe(2);
    expect(r.suggestedPriority).toBe("HIGH");
  });

  it("classifies an English fire report as قسم الحرائق with HIGH priority", async () => {
    const p = new EnhancedRuleBasedAiProvider();
    const r = await p.classify(
      {
        title: "Fire downtown",
        description: "Heavy smoke and flames coming from a warehouse, urgent",
      },
      {
        categories: PUBLIC_CATEGORIES,
        duplicateCandidateId: null,
        suggestedKbId: null,
      }
    );
    expect(r.predictedCategoryId).toBe(4);
    expect(r.suggestedPriority).toBe("HIGH");
  });

  it("falls back to قسم الخدمات العامة when no hints match", async () => {
    const p = new EnhancedRuleBasedAiProvider();
    const r = await p.classify(
      { title: "بلاغ عام", description: "تفاصيل قصيرة بدون كلمات مفتاحية" },
      {
        categories: PUBLIC_CATEGORIES,
        duplicateCandidateId: null,
        suggestedKbId: null,
      }
    );
    expect(r.predictedCategoryId).toBe(10);
  });

  it("suggests LOW priority when language is non-urgent", async () => {
    const p = new EnhancedRuleBasedAiProvider();
    const r = await p.classify(
      {
        title: "إنارة الشارع",
        description: "هناك عمود إنارة معطل، الموضوع طفيف ويمكن معالجته لاحقا",
      },
      {
        categories: PUBLIC_CATEGORIES,
        duplicateCandidateId: null,
        suggestedKbId: null,
      }
    );
    expect(r.suggestedPriority).toBe("LOW");
  });
});
