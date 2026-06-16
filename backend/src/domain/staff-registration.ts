/** Domains allowed for self-service staff registration (comma-separated in env). */
export function getStaffEmailDomains(): string[] {
  const raw =
    process.env.STAFF_REGISTRATION_EMAIL_DOMAINS ?? "sisms.local,gov.sy";
  return raw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

/** Pre-approved employee numbers for registration when official email is unavailable. */
export function getAllowedEmployeeNumbers(): string[] {
  const raw =
    process.env.STAFF_REGISTRATION_EMPLOYEE_NUMBERS ??
    "EMP-1001,EMP-1002,STAFF-2024";
  return raw
    .split(",")
    .map((n) => n.trim().toUpperCase())
    .filter(Boolean);
}

export function isOfficialStaffEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const at = normalized.indexOf("@");
  if (at <= 0) return false;
  const domain = normalized.slice(at + 1);
  return getStaffEmailDomains().some(
    (allowed) => domain === allowed || domain.endsWith(`.${allowed}`)
  );
}

export function isAllowedEmployeeNumber(employeeNumber: string): boolean {
  const normalized = employeeNumber.trim().toUpperCase();
  if (!normalized) return false;
  return getAllowedEmployeeNumbers().includes(normalized);
}

export type StaffRegistrationCheck =
  | { ok: true }
  | { ok: false; reason: "missing_number" | "not_eligible" };

/** Staff must supply an employee number and pass email-domain OR allowlist verification. */
export function verifyStaffRegistration(input: {
  email: string;
  employeeNumber: string;
}): StaffRegistrationCheck {
  if (!input.employeeNumber?.trim()) {
    return { ok: false, reason: "missing_number" };
  }
  if (
    isOfficialStaffEmail(input.email) ||
    isAllowedEmployeeNumber(input.employeeNumber)
  ) {
    return { ok: true };
  }
  return { ok: false, reason: "not_eligible" };
}
