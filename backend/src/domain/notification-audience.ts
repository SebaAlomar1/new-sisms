import type { NotificationType, Role } from "@prisma/client";
import { isSystemAdmin } from "./admin-zones.js";
import { technicianCanAccessIncident } from "./incident-access.js";

export type IncidentNotificationContext = {
  creatorId: string;
  technicianId: string | null;
};

/** Staff approvers (موظف اعتماد) — not the system administrator. */
export function isStaffApprover(user: { role: string; email: string }): boolean {
  return user.role === "ADMIN" && !isSystemAdmin(user);
}

export function userCanAccessIncidentNotification(
  userId: string,
  role: Role,
  incident: IncidentNotificationContext
): boolean {
  if (role === "ADMIN") return true;
  if (role === "EMPLOYEE") return incident.creatorId === userId;
  if (role === "TECHNICIAN") return technicianCanAccessIncident(incident, userId);
  return false;
}

/** Whether an unread row should stay visible for this signed-in user. */
export function shouldDeliverNotificationToUser(
  userId: string,
  role: Role,
  email: string,
  row: {
    type: NotificationType;
    incident?: IncidentNotificationContext | null;
  }
): boolean {
  if (!row.incident) {
    return role === "ADMIN" && isSystemAdmin({ role, email });
  }

  if (!userCanAccessIncidentNotification(userId, role, row.incident)) {
    return false;
  }

  if (role === "TECHNICIAN") {
    return ["ASSIGNED", "NEW_COMMENT", "STATUS_CHANGED", "SLA_WARNING", "ESCALATION"].includes(row.type);
  }

  if (role === "EMPLOYEE") {
    return row.type !== "INCIDENT_CREATED";
  }

  if (role === "ADMIN") {
    if (isSystemAdmin({ role, email })) {
      return row.type === "ESCALATION";
    }
    return ["INCIDENT_CREATED", "STATUS_CHANGED", "SLA_WARNING", "ESCALATION"].includes(row.type);
  }

  return false;
}
