export type IncidentCategoryRef = { id?: number; name: string };

export type IncidentDepartmentRef = {
  id?: number;
  nameAr: string;
  nameEn: string;
  code?: string;
};

export type IncidentUserRef = { id?: string; fullName: string; email?: string };

export type IncidentListItem = Record<string, unknown> & {
  id: number;
  title: string;
  status: string;
  priority: string;
  createdAt: string;
  endTime?: string | null;
  resolvedAt?: string | null;
  category?: IncidentCategoryRef;
  serviceDepartment?: IncidentDepartmentRef | null;
  technician?: IncidentUserRef | null;
  creator?: IncidentUserRef | null;
};

/** Prefer endTime, then resolvedAt — when the incident was finished. */
export function incidentEndAt(row: Pick<IncidentListItem, "endTime" | "resolvedAt">): string | null {
  const value = row.endTime ?? row.resolvedAt;
  return value ? String(value) : null;
}
