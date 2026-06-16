import { CITY_CODES } from "./cities.js";
import { ORG_DEPARTMENT_CODES, type OrgDepartmentCode } from "./org-departments.js";

/** Primary demo city — agency accounts use short emails (no city suffix). */
export const PRIMARY_DEMO_CITY_CODE = "DAMASCUS";

export function deptEmailSlug(deptCode: string): string {
  return deptCode.toLowerCase().replace(/_/g, "-");
}

/** Canonical agency login email for a department in a city. */
export function agencyEmail(deptCode: string, cityCode: string): string {
  const slug = deptEmailSlug(deptCode);
  if (cityCode.toUpperCase() === PRIMARY_DEMO_CITY_CODE) {
    return `agency-${slug}@sisms.local`;
  }
  return `agency-${slug}-${cityCode.toLowerCase()}@sisms.local`;
}

/**
 * Accept legacy long-form Damascus emails (agency-water-damascus@) and short docs form.
 */
export function resolveAgencyLoginEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  const damascusLong = /^agency-([a-z0-9-]+)-damascus@sisms\.local$/;
  const match = damascusLong.exec(email);
  if (match) {
    return `agency-${match[1]}@sisms.local`;
  }
  return email;
}

export function deptCodeFromEmailSlug(slug: string): OrgDepartmentCode | null {
  for (const code of ORG_DEPARTMENT_CODES) {
    if (deptEmailSlug(code) === slug) return code;
  }
  return null;
}

/** Parse a demo agency login email into department slug (ignores any embedded city suffix). */
export function parseAgencyLoginEmail(raw: string): { deptSlug: string } | null {
  const email = resolveAgencyLoginEmail(raw.trim().toLowerCase());

  for (const cityCode of CITY_CODES) {
    const suffix = `-${cityCode.toLowerCase()}@sisms.local`;
    if (email.endsWith(suffix)) {
      const prefix = email.slice(0, -suffix.length);
      if (!prefix.startsWith("agency-")) return null;
      return { deptSlug: prefix.slice("agency-".length) };
    }
  }

  const shortMatch = /^agency-([a-z0-9-]+)@sisms\.local$/.exec(email);
  if (shortMatch) {
    return { deptSlug: shortMatch[1]! };
  }
  return null;
}

export function isAgencyLoginEmail(raw: string): boolean {
  return parseAgencyLoginEmail(raw) != null;
}

/** Map a generic agency email + session city to the city-scoped agency account. */
export function resolveAgencyEmailForCity(rawEmail: string, cityCode: string): string {
  const parsed = parseAgencyLoginEmail(rawEmail);
  if (!parsed) return resolveAgencyLoginEmail(rawEmail);
  const deptCode = deptCodeFromEmailSlug(parsed.deptSlug);
  if (!deptCode) return resolveAgencyLoginEmail(rawEmail);
  return agencyEmail(deptCode, cityCode);
}

export function listAgencyEmailsForCity(cityCode: string, deptCodes: readonly OrgDepartmentCode[]): string[] {
  return deptCodes.map((code) => agencyEmail(code, cityCode));
}
