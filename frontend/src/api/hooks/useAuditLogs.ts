import { useQuery } from "@tanstack/react-query";
import { api } from "../axios";

export type AuditLogRow = Record<string, unknown> & {
  id: number;
  incidentId: number;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  actor: { id: string; fullName: string; email: string; role: string };
  incident: {
    id: number;
    title: string;
    status: string;
    serviceDepartment: { id: number; nameAr: string; nameEn: string; code: string } | null;
  };
};

export type AuditLogsPagedResult = {
  items: AuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
};

export function useAuditLogs(params?: { incidentId?: number; limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: async () => {
      const { data } = await api.get<AuditLogRow[]>("/api/audit-logs", { params });
      return data;
    },
  });
}

export function useAuditLogsPaged(params: { page: number; pageSize: number; incidentId?: number }) {
  return useQuery({
    queryKey: ["audit-logs", "paged", params],
    queryFn: async () => {
      const { data } = await api.get<AuditLogsPagedResult>("/api/audit-logs", { params });
      return data;
    },
    placeholderData: (prev) => prev,
  });
}
