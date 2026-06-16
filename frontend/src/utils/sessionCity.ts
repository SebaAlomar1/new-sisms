import type { AppDispatch } from "../store/store";
import { setSelectedCity } from "../store/citySlice";
import { isCityNotListed } from "../constants/city";

/** Persist the city picked on login/register into Redux + localStorage. */
export function persistSessionCity(dispatch: AppDispatch, cityValue: string): number | null {
  if (isCityNotListed(cityValue)) return null;
  const id = Number(cityValue);
  if (!Number.isFinite(id) || id <= 0) return null;
  dispatch(setSelectedCity(id));
  return id;
}
