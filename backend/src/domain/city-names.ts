/** Validation and filtering for official city names shown in login/register. */

import { createHash } from "node:crypto";
import { CITY_CODES, deriveCityCode, normalizeCityNameForMatch } from "./cities.js";

/** Arabic letters, spaces, hyphen, tatweel — no Latin digits. */
const ARABIC_CITY_NAME = /^[\u0621-\u064A\s\-]+$/u;

const JUNK_NAME_EN_PREFIXES = [/^test city\b/i, /^approved city\b/i] as const;

/** Long numeric suffixes from integration / demo data (e.g. Approved City 17813757778743). */
const LONG_DIGIT_RUN = /\d{4,}/;

export function isValidArabicCityName(name: string): boolean {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 80) return false;
  if (!ARABIC_CITY_NAME.test(trimmed)) return false;
  if (LONG_DIGIT_RUN.test(trimmed)) return false;
  return true;
}

export function isJunkCityRecord(city: {
  code: string;
  nameAr: string;
  nameEn: string;
}): boolean {
  if (city.code.startsWith("TEST_")) return true;
  if (city.nameAr === "مدينة تجريبية") return true;
  if (LONG_DIGIT_RUN.test(city.nameAr)) return true;
  for (const pattern of JUNK_NAME_EN_PREFIXES) {
    if (pattern.test(city.nameEn.trim())) return true;
  }
  return false;
}

export function isDisplayableCity(city: {
  code: string;
  nameAr: string;
  nameEn: string;
}): boolean {
  if (isJunkCityRecord(city)) return false;
  return isValidArabicCityName(city.nameAr);
}

export function filterDisplayableCities<T extends { code: string; nameAr: string; nameEn: string }>(
  cities: T[]
): T[] {
  return dedupeCitiesByNormalizedName(cities.filter(isDisplayableCity));
}

const OFFICIAL_CITY_CODES = new Set<string>(CITY_CODES);

function cityListPreference(city: {
  code: string;
  sortOrder?: number;
  id?: number;
}): [number, number, number] {
  const rank = OFFICIAL_CITY_CODES.has(city.code) ? 0 : city.code.startsWith("CITY_") ? 2 : 1;
  return [rank, city.sortOrder ?? 9999, city.id ?? 999_999];
}

/** Keep one row per normalized Arabic name — official governorates win over ad-hoc entries. */
export function dedupeCitiesByNormalizedName<
  T extends { id?: number; code: string; nameAr: string; nameEn: string; sortOrder?: number },
>(cities: T[]): T[] {
  const bestByName = new Map<string, T>();

  for (const city of cities) {
    const key = normalizeCityNameForMatch(city.nameAr);
    if (!key) continue;
    const existing = bestByName.get(key);
    if (!existing) {
      bestByName.set(key, city);
      continue;
    }
    const [rankA, sortA, idA] = cityListPreference(city);
    const [rankB, sortB, idB] = cityListPreference(existing);
    if (rankA < rankB || (rankA === rankB && sortA < sortB) || (rankA === rankB && sortA === sortB && idA < idB)) {
      bestByName.set(key, city);
    }
  }

  return [...bestByName.values()].sort(
    (a, b) => cityListPreference(a)[1] - cityListPreference(b)[1] || cityListPreference(a)[2] - cityListPreference(b)[2]
  );
}

export function assertValidArabicCityName(name: string, field = "City name"): string {
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!isValidArabicCityName(trimmed)) {
    throw new Error(
      `${field} must be Arabic only (2–80 characters, no numbers or Latin text)`
    );
  }
  return trimmed;
}

/** Stable city code — Latin slug from English name, or hash fallback for Arabic-only names. */
export function resolveCityCode(nameAr: string, nameEn: string, explicitCode?: string): string {
  const direct = explicitCode?.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  if (direct) return direct;

  const fromEn = deriveCityCode(nameEn).replace(/[^A-Z0-9_]/g, "_");
  if (fromEn && fromEn !== "CITY") return fromEn;

  const hash = createHash("sha256").update(nameAr).digest("hex").slice(0, 10).toUpperCase();
  return `CITY_${hash}`;
}
