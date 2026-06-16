import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppSelector } from "../hooks/useAppSelector";

/** Invalidate city-scoped dashboard and incident queries when the session city changes. */
export function useCityScopeSync() {
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const qc = useQueryClient();

  useEffect(() => {
    if (cityId == null) return;
    void qc.invalidateQueries({ queryKey: ["dashboard"] });
    void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    void qc.invalidateQueries({ queryKey: ["incidents"] });
  }, [cityId, qc]);
}
