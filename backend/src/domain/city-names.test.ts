import { describe, expect, it } from "vitest";
import {
  dedupeCitiesByNormalizedName,
  filterDisplayableCities,
  isDisplayableCity,
  isJunkCityRecord,
  isValidArabicCityName,
} from "./city-names.js";

describe("city-names", () => {
  it("accepts official Arabic city names", () => {
    expect(isValidArabicCityName("دمشق")).toBe(true);
    expect(isValidArabicCityName("دير الزور")).toBe(true);
    expect(isValidArabicCityName("  طرطوس  ")).toBe(true);
  });

  it("rejects Latin, digits, and junk patterns", () => {
    expect(isValidArabicCityName("Approved City 17813757778743")).toBe(false);
    expect(isValidArabicCityName("Test City")).toBe(false);
    expect(isValidArabicCityName("City123")).toBe(false);
    expect(isValidArabicCityName("ا")).toBe(false);
  });

  it("flags integration test junk records", () => {
    expect(
      isJunkCityRecord({
        code: "APPROVED_CITY_123",
        nameAr: "Approved City 17813757778743",
        nameEn: "Approved City 17813757778743",
      })
    ).toBe(true);
    expect(
      isJunkCityRecord({
        code: "TEST_1",
        nameAr: "مدينة تجريبية",
        nameEn: "Test City 1",
      })
    ).toBe(true);
  });

  it("filters displayable cities for public lists", () => {
    const rows = filterDisplayableCities([
      { code: "DAMASCUS", nameAr: "دمشق", nameEn: "Damascus" },
      { code: "JUNK", nameAr: "Approved City 99", nameEn: "Approved City 99" },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.nameAr).toBe("دمشق");
    expect(isDisplayableCity({ code: "TARTUS", nameAr: "طرطوس", nameEn: "Tartus" })).toBe(true);
  });

  it("dedupes cities with the same normalized Arabic name", () => {
    const rows = dedupeCitiesByNormalizedName([
      { id: 10, code: "CITY_ABC", nameAr: "حلب", nameEn: "Aleppo Copy", sortOrder: 50 },
      { id: 2, code: "ALEPPO", nameAr: "حلب", nameEn: "Aleppo", sortOrder: 2 },
      { id: 3, code: "DAMASCUS", nameAr: "دمشق", nameEn: "Damascus", sortOrder: 3 },
    ]);
    expect(rows).toHaveLength(2);
    expect(rows.find((c) => c.nameAr === "حلب")?.code).toBe("ALEPPO");
    expect(rows.find((c) => c.nameAr === "دمشق")?.code).toBe("DAMASCUS");
  });
});
