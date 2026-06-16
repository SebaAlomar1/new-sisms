import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";
import type { CityRow } from "./useCities";

export type CityRequestRow = {
  id: number;
  requestedCityName: string;
  createdAt: string;
  requester: { id: string; fullName: string; email: string };
};

export function useCityRequests() {
  return useQuery({
    queryKey: ["cityRequests"],
    queryFn: async () => {
      const { data } = await api.get<CityRequestRow[]>("/api/system/city-requests");
      return data;
    },
    refetchInterval: 60_000,
  });
}

export function useApproveCityRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.post<CityRow>(`/api/system/city-requests/${id}/approve`);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cityRequests"] });
      void qc.invalidateQueries({ queryKey: ["cities"] });
    },
  });
}

export function useRejectCityRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.post(`/api/system/city-requests/${id}/reject`);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["cityRequests"] }),
  });
}
