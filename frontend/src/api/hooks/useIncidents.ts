import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type IncidentsListFilters = {
  status?: string;
  statusGroup?: "resolved" | "pending" | "open";
  priority?: string;
  categoryId?: number;
  serviceDepartmentId?: number;
  sort?: "newest" | "oldest" | "priority";
  cityId?: number;
};

export type IncidentsPagedParams = IncidentsListFilters & {
  page: number;
  pageSize: number;
};

export type IncidentsPagedResult<T = unknown> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

/** Full list (legacy — prefer useIncidentsRecent on dashboards). */
export function useIncidents(filters?: IncidentsListFilters) {
  return useQuery({
    queryKey: ["incidents", filters],
    queryFn: async () => {
      const { data } = await api.get("/api/incidents", { params: filters });
      return data as unknown[];
    },
  });
}

/** Recent incidents for dashboard widgets. */
export function useIncidentsRecent<T = unknown>(
  limit = 8,
  cityId: number | null = null,
  options?: { cityScoped?: boolean }
) {
  const cityScoped = options?.cityScoped !== false;
  const effectiveCityId = cityScoped ? cityId : null;
  return useQuery({
    queryKey: ["incidents", "recent", limit, effectiveCityId, cityScoped],
    queryFn: async () => {
      const { data } = await api.get<T[]>("/api/incidents/recent", {
        params: {
          limit,
          ...(effectiveCityId != null ? { cityId: effectiveCityId } : {}),
        },
      });
      return data;
    },
    enabled: cityScoped ? cityId != null : true,
  });
}

/** Paginated list for incident table pages. */
export function useIncidentsPaged<T = unknown>(params: IncidentsPagedParams) {
  return useQuery({
    queryKey: ["incidents", "paged", params],
    queryFn: async () => {
      const { data } = await api.get("/api/incidents", { params });
      return data as IncidentsPagedResult<T>;
    },
    placeholderData: (prev) => prev,
  });
}

export function useIncidentDetail(id: number | null) {
  return useQuery({
    queryKey: ["incident", id],
    enabled: id != null,
    queryFn: async () => {
      const { data } = await api.get(`/api/incidents/${id}`);
      return data as IncidentDetailResponse;
    },
  });
}

export type IncidentDetailResponse = {
  incident: Record<string, unknown> & {
    id: number;
    title: string;
    status: string;
    priority: string;
    description: string;
    location: string;
    technician?: { id: string; fullName: string; email: string } | null;
    creator: { id: string; fullName: string; email: string };
  };
  timeline: Array<
    | {
        type: "COMMENT";
        at: string;
        payload: { commentText: string; user: { fullName: string } };
      }
    | {
        type: "AUDIT";
        at: string;
        payload: {
          action: string;
          oldValue?: string | null;
          newValue?: string | null;
          actor: { fullName: string };
        };
      }
  >;
  expectedResolution?: {
    slaDays: number;
    expectedDays: number | null;
    sampleCount: number;
    windowSize: number;
    similarity: "department" | "category" | "priority";
    performance: "better" | "worse" | "on_track" | null;
  } | null;
  /** When true, technician may set a synthetic resolution duration on close. */
  slaTestMode?: boolean;
};

export function useCreateIncident() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      description: string;
      location: string;
      cityId: number;
    }) => {
      const { data } = await api.post("/api/incidents", payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
    },
  });
}

export function usePostComment(incidentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      const { data } = await api.post(`/api/incidents/${incidentId}/comments`, { text });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incident", incidentId] });
    },
  });
}

export function useUpdateIncidentStatus(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      status: string;
      resolutionSummary?: string;
      testResolutionDays?: number;
      testClosedAt?: string;
    }) => {
      const { data } = await api.patch(`/api/incidents/${id}/status`, payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard", "department-performance"] });
    },
  });
}

export function useUpdateIncidentPriority(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { priority: string }) => {
      const { data } = await api.patch(`/api/incidents/${id}/priority`, payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard", "department-performance"] });
    },
  });
}

export function useAssignIncident(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (technicianId: string) => {
      const { data } = await api.patch(`/api/incidents/${id}/assign`, { technicianId });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
    },
  });
}

export function useCancelIncident(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload?: { cancelReason?: string }) => {
      const { data } = await api.post(`/api/incidents/${id}/cancel`, payload ?? {});
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard", "department-performance"] });
    },
  });
}

export function useApproveIncident(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { serviceDepartmentId: number }) => {
      const { data } = await api.post(`/api/incidents/${id}/approve`, payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
      void qc.invalidateQueries({ queryKey: ["slaStats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard", "department-performance"] });
    },
  });
}
