import { api } from "../api/axios";
import { type CityRow } from "../api/hooks/useCities";
import { isCityNotListed } from "../constants/city";

export type CityAfterAuthResult =
  | { pending: true }
  | { pending: false; sessionCityId: number; matchedExisting?: boolean };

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
  if (isCityNotListed(cityValue)) return null;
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

export async function applyCityAfterAuth(
  cityValue: string,
  requestedCityName: string | undefined
): Promise<CityAfterAuthResult> {
  const cities = await loadCitiesForMatch();

  if (isCityNotListed(cityValue)) {
    const name = requestedCityName?.trim();
    if (!name) {
      throw new Error("Requested city name is required");
    }

    const { data: status } = await api.get<{ status: string }>("/api/cities/my-request-status");
    if (status.status === "pending") {
      return { pending: true };
    }

    const { data } = await api.post<{ resolvedCityId?: number }>("/api/cities/missing-request", {
      requestedCityName: name,
    });
    if (data.resolvedCityId && data.resolvedCityId > 0) {
      return { pending: false, sessionCityId: data.resolvedCityId, matchedExisting: true };
    }
    return { pending: true };
  }

  const sessionCityId = resolveSessionCityFromList(cityValue, cities);
  if (sessionCityId == null) {
    const id = Number(cityValue);
    throw new CitySelectionError(!Number.isFinite(id) || id <= 0 ? "invalid" : "not_available");
  }

  return { pending: false, sessionCityId };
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
