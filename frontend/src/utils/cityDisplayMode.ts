import type { AuthUser } from "../types/auth";
import { adminZoneForUser } from "./authPaths";

export type CityDisplayMode = "admin-switcher" | "readonly";

/** Admin zone: full city switcher + add button. All other roles: read-only label. */
export function cityDisplayModeForUser(user: Pick<AuthUser, "role" | "email">): CityDisplayMode {
  return adminZoneForUser(user) === "system" ? "admin-switcher" : "readonly";
}

export function canAddCityForUser(user: Pick<AuthUser, "role" | "email"> | null | undefined): boolean {
  return Boolean(user && cityDisplayModeForUser(user) === "admin-switcher");
}
