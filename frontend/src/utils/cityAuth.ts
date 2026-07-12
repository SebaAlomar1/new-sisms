import { api } from "../api/axios";
import { type CityRow } from "../api/hooks/useCities";

export type CitySelectionIssue = "invalid" | "not_available";

export class CitySelectionError extends Error {
  constructor(public readonly issue: CitySelectionIssue) {
    super(issue);
    this.name = "CitySelectionError";
  }
}

export function resolveSessionCityFromList(
  cityValue: string,
  cities: Pick<CityRow, "id">[]
): number | null {
  const id = Number(cityValue);
  if (!Number.isFinite(id) || id <= 0) return null;
  return cities.some((c) => c.id === id) ? id : null;
}

export function citySelectionErrorMessage(
  issue: CitySelectionIssue,
  t: (key: string) => string
): string {
  return issue === "invalid" ? t("city.invalidSelection") : t("city.notAvailable");
}

export async function loadCitiesForMatch(): Promise<CityRow[]> {
  const { data } = await api.get<CityRow[]>("/api/cities");
  return data;
}

/** Resolve a picked city id against the active cities list after login/register. */
export async function applyCityAfterAuth(cityValue: string): Promise<number> {
  const cities = await loadCitiesForMatch();
  return assertCityInList(cityValue, cities);
}

/** Validate a picked city id against the active cities list (for pre-login checks). */
export function assertCityInList(
  cityValue: string,
  cities: Pick<CityRow, "id">[]
): number {
  const sessionCityId = resolveSessionCityFromList(cityValue, cities);
  if (sessionCityId == null) {
    const id = Number(cityValue);
    throw new CitySelectionError(!Number.isFinite(id) || id <= 0 ? "invalid" : "not_available");
  }
  return sessionCityId;
}
