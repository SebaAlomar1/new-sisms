import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export function useNotifications(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const { data } = await api.get("/api/system/notifications");
      return data;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.patch(`/api/system/notifications/${id}/read`);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useDashboard(cityId: number | null) {
  return useQuery({
    queryKey: ["dashboard", cityId],
    queryFn: async () => {
      const { data } = await api.get("/api/system/dashboard", { params: { cityId } });
      return data;
    },
    enabled: cityId != null,
  });
}

/** Admin monthly reported/resolved series for the incidents overview chart. */
export function useMonthlyIncidentsOverview(year: number, cityId: number | null) {
  return useQuery({
    queryKey: ["dashboard", "monthly", year, cityId],
    queryFn: async () => {
      const { data } = await api.get("/api/system/dashboard/monthly", { params: { year, cityId } });
      return data;
    },
    enabled: cityId != null,
  });
}

/** Average resolution time per directorate, split by priority. */
export function useDepartmentPriorityPerformance(cityId: number | null) {
  return useQuery({
    queryKey: ["dashboard", "department-performance", cityId],
    queryFn: async () => {
      const { data } = await api.get("/api/system/dashboard/department-performance", {
        params: { cityId },
      });
      return data;
    },
    enabled: cityId != null,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
  });
}

/** Role-scoped KPIs + chart series for employees and technicians (`GET /api/dashboard/summary`). */
export function useDashboardSummary(
  cityId: number | null,
  options?: { cityScoped?: boolean }
) {
  const cityScoped = options?.cityScoped !== false;
  return useQuery({
    queryKey: ["dashboardSummary", cityId, cityScoped],
    queryFn: async () => {
      const { data } = await api.get("/api/dashboard/summary", {
        params: cityId != null ? { cityId } : {},
      });
      return data;
    },
    enabled: cityScoped ? cityId != null : true,
  });
}
