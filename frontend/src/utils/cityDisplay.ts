import type { CityRow } from "../api/hooks/useCities";
import { normalizeCityNameForMatch } from "./cityMatch";

/** Arabic-only label for login/register city picker. */
export function cityAuthLabel(city: Pick<CityRow, "nameAr">): string {
  return city.nameAr.trim();
}

const OFFICIAL_CITY_CODES = new Set([
  "IDLIB",
  "ALEPPO",
  "DAMASCUS",
  "HOMS",
  "HAMA",
  "LATAKIA",
  "TARTUS",
  "DEIR_EZ_ZOR",
]);

function cityListPreference(city: Pick<CityRow, "code" | "sortOrder" | "id">): [number, number, number] {
  const rank = OFFICIAL_CITY_CODES.has(city.code) ? 0 : city.code.startsWith("CITY_") ? 2 : 1;
  return [rank, city.sortOrder ?? 9999, city.id ?? 999_999];
}

export function dedupeCitiesByNormalizedName(cities: CityRow[]): CityRow[] {
  const bestByName = new Map<string, CityRow>();

  for (const city of cities) {
    const key = normalizeCityNameForMatch(city.nameAr);
    if (!key) continue;
    const existing = bestByName.get(key);
    if (!existing) {
      bestByName.set(key, city);
      continue;
    }
    const [rankA, sortA, idA] = cityListPreference(city);
    const [rankB, sortB, idB] = cityListPreference(existing);
    if (rankA < rankB || (rankA === rankB && sortA < sortB) || (rankA === rankB && sortA === sortB && idA < idB)) {
      bestByName.set(key, city);
    }
  }

  return [...bestByName.values()].sort(
    (a, b) => cityListPreference(a)[1] - cityListPreference(b)[1] || cityListPreference(a)[2] - cityListPreference(b)[2]
  );
}

/** Client-side safety net — API already filters junk cities and dedupes by name. */
export function filterCitiesForAuthPicker(cities: CityRow[]): CityRow[] {
  const filtered = cities.filter((city) => {
    const name = city.nameAr.trim();
    if (name.length < 2) return false;
    if (name === "مدينة تجريبية") return false;
    if (!/^[\u0621-\u064A\s\-]+$/u.test(name)) return false;
    if (/\d{4,}/.test(name) || /^(test city|approved city)/i.test(city.nameEn.trim())) return false;
    if (city.code.startsWith("TEST_")) return false;
    return true;
  });
  return dedupeCitiesByNormalizedName(filtered);
}
