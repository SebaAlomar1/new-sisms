import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type UserRole = "EMPLOYEE" | "TECHNICIAN" | "ADMIN";

export type TechnicianRow = {
  id: string;
  fullName: string;
  email: string;
  department: string;
};

export type SystemUserRow = TechnicianRow & {
  role: UserRole;
  createdAt: string;
};

export function useTechnicians(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["technicians"],
    queryFn: async () => {
      const { data } = await api.get<TechnicianRow[]>("/api/users/technicians");
      return data;
    },
    enabled: options?.enabled ?? true,
  });
}

export function useAllUsers(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const { data } = await api.get<SystemUserRow[]>("/api/users");
      return data;
    },
    enabled: options?.enabled ?? true,
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/api/users/${userId}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["users"] });
      void qc.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: UserRole }) => {
      const { data } = await api.patch(`/api/users/${userId}/role`, { role });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["users"] });
      void qc.invalidateQueries({ queryKey: ["technicians"] });
    },
  });
}

export function useCreateTechnician() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { fullName: string; email: string; password: string; department: string }) => {
      const { data } = await api.post("/api/users/technicians", payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["technicians"] });
      void qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
