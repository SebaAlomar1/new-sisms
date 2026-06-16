import { describe, expect, it } from "vitest";
import { cityAuthLabel, dedupeCitiesByNormalizedName, filterCitiesForAuthPicker } from "./cityDisplay";

describe("cityDisplay", () => {
  it("shows Arabic-only auth labels", () => {
    expect(cityAuthLabel({ nameAr: "  طرطوس  " })).toBe("طرطوس");
  });

  it("filters junk cities from auth picker", () => {
    const filtered = filterCitiesForAuthPicker([
      { id: 1, code: "TARTUS", nameAr: "طرطوس", nameEn: "Tartus", sortOrder: 7 },
      {
        id: 2,
        code: "JUNK",
        nameAr: "Approved City 17813757778743",
        nameEn: "Approved City 17813757778743",
        sortOrder: 99,
      },
    ]);
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.nameAr).toBe("طرطوس");
  });

  it("dedupes duplicate Arabic city names in auth picker", () => {
    const filtered = filterCitiesForAuthPicker([
      { id: 1, code: "ALEPPO", nameAr: "حلب", nameEn: "Aleppo", sortOrder: 2 },
      { id: 99, code: "CITY_X", nameAr: "حلب", nameEn: "Aleppo 2", sortOrder: 99 },
      { id: 2, code: "DAMASCUS", nameAr: "دمشق", nameEn: "Damascus", sortOrder: 3 },
    ]);
    expect(filtered).toHaveLength(2);
    expect(filtered.find((c) => c.nameAr === "حلب")?.code).toBe("ALEPPO");
  });

  it("dedupe helper keeps official governorate codes", () => {
    const rows = dedupeCitiesByNormalizedName([
      { id: 5, code: "CITY_HASH", nameAr: "حمص", nameEn: "Homs Alt", sortOrder: 40 },
      { id: 4, code: "HOMS", nameAr: "حمص", nameEn: "Homs", sortOrder: 4 },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.code).toBe("HOMS");
  });
});
