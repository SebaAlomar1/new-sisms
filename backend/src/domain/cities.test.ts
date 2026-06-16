import { describe, expect, it } from "vitest";

import { cityNamesMatch, normalizeCityNameForMatch } from "./cities.js";

describe("city name matching", () => {
  it("normalizes whitespace and case", () => {
    expect(normalizeCityNameForMatch("  Deir   Ez-Zor ")).toBe("deir ez-zor");
  });

  it("matches requested name against Arabic or English city labels", () => {
    const city = { nameAr: "دير الزور", nameEn: "Deir Ez-Zor" };
    expect(cityNamesMatch("دير الزور", city)).toBe(true);
    expect(cityNamesMatch("  دير   الزور ", city)).toBe(true);
    expect(cityNamesMatch("deir ez-zor", city)).toBe(true);
    expect(cityNamesMatch("حمص", city)).toBe(false);
  });
});
