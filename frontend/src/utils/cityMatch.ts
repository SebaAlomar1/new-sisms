import type { CityRow } from "../api/hooks/useCities";
import { isCityNotListed } from "../constants/city";

export function normalizeCityNameForMatch(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

export function cityNamesMatch(
  requestedName: string,
  city: Pick<CityRow, "nameAr" | "nameEn">
): boolean {
  const normalized = normalizeCityNameForMatch(requestedName);
  return (
    normalizeCityNameForMatch(city.nameAr) === normalized ||
    normalizeCityNameForMatch(city.nameEn) === normalized
  );
}

export function findCityByRequestedName(
  cities: CityRow[],
  requestedName: string
): CityRow | undefined {
  const name = requestedName.trim();
  if (!name) return undefined;
  return cities.find((city) => cityNamesMatch(name, city));
}

export function resolveExistingCityFromForm(
  cities: CityRow[],
  cityId: string,
  requestedCityName: string | undefined
): CityRow | undefined {
  if (!isCityNotListed(cityId)) return undefined;
  return findCityByRequestedName(cities, requestedCityName ?? "");
}
