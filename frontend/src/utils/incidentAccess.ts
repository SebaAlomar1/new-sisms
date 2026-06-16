import type { Role } from "../types/auth";

export type IncidentAccessContext = {
  creatorId: string;
  technicianId: string | null;
};

/** Mirrors backend `assertIncidentAccess` / attachment access rules. */
export function canAccessIncident(
  role: Role,
  userId: string,
  incident: IncidentAccessContext
): boolean {
  if (role === "ADMIN") return true;
  if (role === "EMPLOYEE") return incident.creatorId === userId;
  if (role === "TECHNICIAN") {
    return incident.technicianId === userId || incident.technicianId === null;
  }
  return false;
}

export function canUploadIncidentAttachments(
  role: Role,
  userId: string,
  incident: IncidentAccessContext
): boolean {
  return canAccessIncident(role, userId, incident);
}
