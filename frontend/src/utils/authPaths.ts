import type { AuthUser, Role } from "../types/auth";

const KNOWN_ROLES: Role[] = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];

/** Demo / canonical emails — system admin on /admin; other ADMIN staff on /employee. */
export const STAFF_APPROVER_EMAIL = "employee@sisms.local";
export const SYSTEM_ADMIN_EMAIL = "admin@sisms.local";

export const CITIZEN_HOME = "/user";
export const STAFF_HOME = "/employee";
export const ADMIN_HOME = "/admin";
export const TECH_HOME = "/tech";

export function isKnownRole(role: string | undefined): role is Role {
  return Boolean(role && KNOWN_ROLES.includes(role as Role));
}

/** Home route from role only (fallback when email is unknown). */
export function homePathForRole(role: AuthUser["role"]): string {
  if (role === "ADMIN") return ADMIN_HOME;
  if (role === "TECHNICIAN") return TECH_HOME;
  return CITIZEN_HOME;
}

/** Home route from role + email — use this after login everywhere. */
export function homePathForUser(user: Pick<AuthUser, "role" | "email">): string {
  const email = user.email.trim().toLowerCase();
  if (user.role === "ADMIN") {
    return email === SYSTEM_ADMIN_EMAIL ? ADMIN_HOME : STAFF_HOME;
  }
  if (user.role === "TECHNICIAN") return TECH_HOME;
  return CITIZEN_HOME;
}

export type AdminZone = "system" | "staff";

export function adminZoneForUser(user: Pick<AuthUser, "role" | "email">): AdminZone | null {
  if (user.role !== "ADMIN") return null;
  return user.email.trim().toLowerCase() === SYSTEM_ADMIN_EMAIL ? "system" : "staff";
}

/** Normalize legacy citizen URLs (/employee → /user). */
export function normalizePathForUser(user: Pick<AuthUser, "role" | "email">, path: string): string {
  if (user.role === "EMPLOYEE" && (path === "/employee" || path.startsWith("/employee/"))) {
    return path.replace(/^\/employee/, CITIZEN_HOME);
  }
  return path;
}

export function userCanAccessPath(user: Pick<AuthUser, "role" | "email">, path: string): boolean {
  const normalized = normalizePathForUser(user, path);
  const zone = adminZoneForUser(user);

  if (user.role === "EMPLOYEE") {
    return normalized === CITIZEN_HOME || normalized.startsWith(`${CITIZEN_HOME}/`);
  }
  if (user.role === "TECHNICIAN") {
    return normalized === TECH_HOME || normalized.startsWith(`${TECH_HOME}/`);
  }
  if (user.role === "ADMIN") {
    if (zone === "staff") {
      return normalized === STAFF_HOME || normalized.startsWith(`${STAFF_HOME}/`);
    }
    return normalized === ADMIN_HOME || normalized.startsWith(`${ADMIN_HOME}/`);
  }
  return false;
}

export function resolvePostLoginPath(
  user: Pick<AuthUser, "role" | "email">,
  from?: string | null
): string {
  const home = homePathForUser(user);
  if (
    !from ||
    from === "/login" ||
    from === "/register" ||
    from.startsWith("/register/")
  ) {
    return home;
  }
  if (!from.startsWith("/") || from.startsWith("//")) return home;
  const normalized = normalizePathForUser(user, from);
  return userCanAccessPath(user, normalized) ? normalized : home;
}

export function incidentPathForUser(user: Pick<AuthUser, "role" | "email">, incidentId: number): string {
  return `${homePathForUser(user)}/incidents/${incidentId}`;
}

/** @deprecated use userCanAccessPath */
export function roleCanAccessPath(role: Role, path: string): boolean {
  return userCanAccessPath({ role, email: "" }, path);
}
