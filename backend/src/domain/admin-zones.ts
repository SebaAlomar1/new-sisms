/** Staff approver (موظف الاعتماد) — not system admin for city-request workflows. */
export const STAFF_APPROVER_EMAIL = "employee@sisms.local";

export function isSystemAdmin(user: { role: string; email: string }): boolean {
  return user.role === "ADMIN" && user.email.trim().toLowerCase() !== STAFF_APPROVER_EMAIL;
}
