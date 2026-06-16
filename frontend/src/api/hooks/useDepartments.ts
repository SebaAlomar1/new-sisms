import { useQuery } from "@tanstack/react-query";
import { api } from "../axios";

export type ServiceDepartment = {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  defaultTechnician?: { id: string; fullName: string; email: string } | null;
};

export function useServiceDepartments(cityId?: number | null) {
  return useQuery({
    queryKey: ["departments", cityId ?? "all"],
    queryFn: async () => {
      const { data } = await api.get<ServiceDepartment[]>("/api/departments", {
        params: cityId != null && cityId > 0 ? { cityId } : {},
      });
      return data;
    },
  });
}

export function departmentLabel(
  dept: Pick<ServiceDepartment, "nameAr" | "nameEn">,
  language: string
): string {
  return language.startsWith("ar") ? dept.nameAr : dept.nameEn;
}
