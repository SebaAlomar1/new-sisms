import { useEffect, useRef } from "react";
import { useCities } from "../api/hooks/useCities";
import { fetchUserProfile } from "../api/sessionCity";
import { useAppDispatch, useAppSelector } from "./useAppSelector";
import { clearSelectedCity, setSelectedCity } from "../store/citySlice";

/**
 * Restore session city only when missing or stale.
 * Never replaces a valid login selection with profile.cityId.
 */
export function useSessionCityFromProfile() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);
  const user = useAppSelector((s) => s.auth.user);
  const selectedCityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const syncedForUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !user) {
      syncedForUserRef.current = null;
      return;
    }
    if (citiesQuery.isLoading) return;

    const cities = citiesQuery.data ?? [];
    if (cities.length === 0) return;

    if (syncedForUserRef.current === user.id) return;

    let cancelled = false;

    void fetchUserProfile().then((profile) => {
      if (cancelled) return;

      const profileCityId = profile.cityId ?? null;
      const profileCityValid =
        profileCityId != null && cities.some((c) => c.id === profileCityId);
      const selectedValid =
        selectedCityId != null && cities.some((c) => c.id === selectedCityId);

      if (selectedValid) {
        syncedForUserRef.current = user.id;
        return;
      }

      if (profileCityValid) {
        dispatch(setSelectedCity(profileCityId!));
      } else if (selectedCityId != null) {
        // Stale duplicate / deactivated id — clear so UI and queries stay consistent.
        dispatch(clearSelectedCity());
      }

      syncedForUserRef.current = user.id;
    });

    return () => {
      cancelled = true;
    };
  }, [status, user, selectedCityId, citiesQuery.isLoading, citiesQuery.data, dispatch]);
}
