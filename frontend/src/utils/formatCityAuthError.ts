import { CitySelectionError, citySelectionErrorMessage } from "./cityAuth";

export function formatCityAuthError(e: unknown, t: (key: string) => string): string | null {
  if (e instanceof CitySelectionError) {
    return citySelectionErrorMessage(e.issue, t);
  }
  return null;
}
