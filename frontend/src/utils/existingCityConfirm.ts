import type { QueryClient } from "@tanstack/react-query";
import { cityLabel, type CityRow } from "../api/hooks/useCities";
import { loadCitiesForMatch } from "./cityAuth";
import { resolveExistingCityFromForm } from "./cityMatch";

export function existingCityNoticeText(
  city: CityRow,
  locale: string,
  t: (key: string, options: { name: string }) => string
): string {
  return t("city.alreadyExistsSelected", { name: cityLabel(city, locale) });
}

export async function findExistingCityFromFormInput(
  qc: QueryClient,
  cityId: string,
  requestedCityName: string | undefined
): Promise<CityRow | undefined> {
  const citiesList = await loadCitiesForMatch();
  qc.setQueryData(["cities"], citiesList);
  return resolveExistingCityFromForm(citiesList, cityId, requestedCityName);
}

export async function findCityById(
  qc: QueryClient,
  cityId: number
): Promise<CityRow | undefined> {
  const citiesList = qc.getQueryData<CityRow[]>(["cities"]) ?? (await loadCitiesForMatch());
  qc.setQueryData(["cities"], citiesList);
  return citiesList.find((city) => city.id === cityId);
}
