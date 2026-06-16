import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type CityRow = {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  region?: string | null;
  sortOrder: number;
};

export function cityLabel(city: Pick<CityRow, "nameAr" | "nameEn">, locale: string): string {
  return locale.startsWith("ar") ? city.nameAr : city.nameEn;
}

export function useCities() {
  return useQuery({
    queryKey: ["cities"],
    queryFn: async () => {
      const { data } = await api.get<CityRow[]>("/api/cities");
      return data;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useCreateCity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string } | { nameAr: string; nameEn: string }) => {
      const { data } = await api.post<CityRow>("/api/system/cities", payload);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["cities"] }),
  });
}

export function useReportMissingCity() {
  return useMutation({
    mutationFn: async (payload: { requestedCityName: string }) => {
      await api.post("/api/cities/missing-request", payload);
    },
  });
}
