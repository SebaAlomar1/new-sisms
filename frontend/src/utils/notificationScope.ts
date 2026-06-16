import type { AuthUser } from "../types/auth";
import { adminZoneForUser } from "./authPaths";

export function isNotificationDashboardPath(
  pathname: string,
  user: Pick<AuthUser, "role" | "email">
): boolean {
  if (user.role === "TECHNICIAN") return pathname.startsWith("/tech");
  if (user.role === "EMPLOYEE") return pathname.startsWith("/user");
  if (user.role === "ADMIN") {
    return adminZoneForUser(user) === "system"
      ? pathname.startsWith("/admin")
      : pathname.startsWith("/employee");
  }
  return false;
}

export function shouldShowNotificationToast(
  user: Pick<AuthUser, "role" | "email">,
  pathname: string,
  payload: { type?: string }
): boolean {
  if (!isNotificationDashboardPath(pathname, user)) return false;

  const type = payload.type ?? "";

  if (user.role === "TECHNICIAN") {
    return ["ASSIGNED", "NEW_COMMENT", "STATUS_CHANGED", "SLA_WARNING", "ESCALATION"].includes(type);
  }
  if (user.role === "EMPLOYEE") {
    return type !== "INCIDENT_CREATED" && type.length > 0;
  }
  if (user.role === "ADMIN") {
    if (adminZoneForUser(user) === "system") {
      return type === "ESCALATION";
    }
    return ["INCIDENT_CREATED", "STATUS_CHANGED", "SLA_WARNING", "ESCALATION"].includes(type);
  }
  return false;
}
