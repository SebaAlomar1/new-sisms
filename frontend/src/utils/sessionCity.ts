import type { AppDispatch } from "../store/store";
import { setSelectedCity } from "../store/citySlice";

/** Persist the city picked on login/register into Redux + localStorage. */
export function persistSessionCity(dispatch: AppDispatch, cityValue: string): number | null {
  const id = Number(cityValue);
  if (!Number.isFinite(id) || id <= 0) return null;
  dispatch(setSelectedCity(id));
  return id;
}
