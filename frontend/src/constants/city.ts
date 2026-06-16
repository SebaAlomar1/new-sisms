/** Sentinel value when the user's city is not in the predefined list. */
export const CITY_NOT_LISTED = "not_listed";

export function isCityNotListed(value: string): boolean {
  return value === CITY_NOT_LISTED;
}

export type CityPick = { id: number; code: string };

/** Session city when user picked "not listed" — default to Damascus, else first available. */
export function resolveSessionCityId(cityValue: string, cities: CityPick[]): number {
  if (!isCityNotListed(cityValue)) {
    return Number(cityValue);
  }
  const damascus = cities.find((c) => c.code === "DAMASCUS");
  return damascus?.id ?? cities[0]?.id ?? 0;
}
