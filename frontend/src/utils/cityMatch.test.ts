import { describe, expect, it } from "vitest";
import { findCityByRequestedName, normalizeCityNameForMatch } from "./cityMatch";

const cities = [
  { id: 1, code: "DAM", nameAr: "دمشق", nameEn: "Damascus", sortOrder: 1 },
  { id: 8, code: "DEZ", nameAr: "دير الزور", nameEn: "Deir ez-Zor", sortOrder: 8 },
];

describe("cityMatch", () => {
  it("normalizes Arabic spacing and hamza variants", () => {
    expect(normalizeCityNameForMatch("  دير   الزور ")).toBe(
      normalizeCityNameForMatch("دير الزور")
    );
  });

  it("finds a city by Arabic or English name", () => {
    expect(findCityByRequestedName(cities, "  دير   الزور ")).toMatchObject({ id: 8 });
    expect(findCityByRequestedName(cities, "deir ez-zor")).toMatchObject({ id: 8 });
    expect(findCityByRequestedName(cities, "دمشق")).toMatchObject({ id: 1 });
  });
});
