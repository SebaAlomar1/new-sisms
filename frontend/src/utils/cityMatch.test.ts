import { describe, expect, it } from "vitest";

import { CITY_NOT_LISTED } from "../constants/city";
import { findCityByRequestedName, resolveExistingCityFromForm } from "./cityMatch";

const cities = [
  { id: 1, code: "DAMASCUS", nameAr: "دمشق", nameEn: "Damascus", sortOrder: 1 },
  { id: 8, code: "DEIR_EZ_ZOR", nameAr: "دير الزور", nameEn: "Deir Ez-Zor", sortOrder: 8 },
];

describe("cityMatch", () => {
  it("matches Arabic and English labels with extra spaces", () => {
    expect(findCityByRequestedName(cities, "  دير   الزور ")).toMatchObject({ id: 8 });
    expect(findCityByRequestedName(cities, "deir ez-zor")).toMatchObject({ id: 8 });
  });

  it("resolves only when not-listed is selected", () => {
    expect(resolveExistingCityFromForm(cities, CITY_NOT_LISTED, "دمشق")).toMatchObject({ id: 1 });
    expect(resolveExistingCityFromForm(cities, "1", "دمشق")).toBeUndefined();
  });
});
