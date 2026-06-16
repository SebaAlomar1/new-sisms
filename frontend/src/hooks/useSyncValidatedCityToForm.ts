import { useEffect } from "react";
import type {
  UseFormGetValues,
  UseFormSetValue,
  FieldValues,
  Path,
  PathValue,
} from "react-hook-form";
import { useCities } from "../api/hooks/useCities";
import { isCityNotListed } from "../constants/city";
import { useAppDispatch, useAppSelector } from "./useAppSelector";
import { clearSelectedCity } from "../store/citySlice";

/** Sync stored city into the form only when it exists in the active cities list. */
export function useSyncValidatedCityToForm<T extends FieldValues>(
  setValue: UseFormSetValue<T>,
  getValues: UseFormGetValues<T>,
  fieldName: Path<T> = "cityId" as Path<T>
) {
  const dispatch = useAppDispatch();
  const storedCityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const cities = citiesQuery.data ?? [];

  useEffect(() => {
    if (citiesQuery.isLoading || cities.length === 0) return;

    const current = String(getValues(fieldName) ?? "");

    if (storedCityId != null) {
      const storedValid = cities.some((c) => c.id === storedCityId);
      if (!storedValid) {
        dispatch(clearSelectedCity());
        if (current === String(storedCityId)) {
          setValue(fieldName, "" as PathValue<T, Path<T>>, { shouldValidate: false });
        }
        return;
      }
      if (!current.trim()) {
        setValue(fieldName, String(storedCityId) as PathValue<T, Path<T>>, { shouldValidate: false });
      }
      return;
    }

    if (current && !isCityNotListed(current) && !cities.some((c) => String(c.id) === current)) {
      setValue(fieldName, "" as PathValue<T, Path<T>>, { shouldValidate: false });
    }
  }, [citiesQuery.isLoading, cities, storedCityId, dispatch, setValue, getValues, fieldName]);
}
