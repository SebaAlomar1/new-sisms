import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type SlaPolicy = {
  cityId: number;
  highPriorityDays: number;
  mediumPriorityDays: number;
  lowPriorityDays: number;
  testModeEnabled: boolean;
  updatedAt: string;
};

export type PriorityExpectedResolution = {
  priority: "HIGH" | "MEDIUM" | "LOW";
  slaDays: number;
  expectedDays: number | null;
  sampleCount: number;
  windowSize: number;
  similarity: "department" | "category" | "priority";
  performance: "better" | "worse" | "on_track" | null;
};

export type SlaCityStats = {
  cityId: number;
  averageResolutionDays: number | null;
  resolutionCount: number;
  officialSlaDays?: {
    highPriorityDays: number;
    mediumPriorityDays: number;
    lowPriorityDays: number;
  };
  slidingWindowByPriority?: PriorityExpectedResolution[];
  slidingWindowTrend?: {
    at: string;
    expectedDays: number;
    sampleCount: number;
    priority: "HIGH" | "MEDIUM" | "LOW";
  }[];
};

export function useSlaPolicy(cityId: number | null) {
  return useQuery({
    queryKey: ["slaPolicy", cityId],
    queryFn: async () => {
      const { data } = await api.get<SlaPolicy>("/api/system/sla-policy", { params: { cityId } });
      return data;
    },
    enabled: cityId != null,
  });
}

export function useSlaCityStats(cityId: number | null, serviceDepartmentId?: number | null) {
  return useQuery({
    queryKey: ["slaStats", cityId, serviceDepartmentId ?? "all"],
    queryFn: async () => {
      const { data } = await api.get<SlaCityStats>("/api/system/sla-stats", {
        params: {
          cityId,
          ...(serviceDepartmentId != null ? { serviceDepartmentId } : {}),
        },
      });
      return data;
    },
    enabled: cityId != null,
    refetchInterval: 60_000,
  });
}

export function useUpdateSlaPolicy(cityId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<SlaPolicy, "updatedAt" | "cityId">) => {
      const { data } = await api.patch<SlaPolicy>("/api/system/sla-policy", payload, {
        params: { cityId },
      });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["slaPolicy", cityId] });
      void qc.invalidateQueries({ queryKey: ["slaStats", cityId] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["incident"] });
    },
  });
}
