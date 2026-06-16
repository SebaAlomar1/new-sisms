/** Syrian governorates / cities used to scope directorates and admin dashboards. */
export const CITY_CODES = [
  "IDLIB",
  "ALEPPO",
  "DAMASCUS",
  "HOMS",
  "HAMA",
  "LATAKIA",
  "TARTUS",
  "DEIR_EZ_ZOR",
] as const;

export type CityCode = (typeof CITY_CODES)[number];

/** Predefined cities — order matches the login/register dropdown. */
export const CITIES_SEED: {
  code: CityCode;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
}[] = [
  { code: "IDLIB", nameAr: "إدلب", nameEn: "Idlib", sortOrder: 1 },
  { code: "ALEPPO", nameAr: "حلب", nameEn: "Aleppo", sortOrder: 2 },
  { code: "DAMASCUS", nameAr: "دمشق", nameEn: "Damascus", sortOrder: 3 },
  { code: "HOMS", nameAr: "حمص", nameEn: "Homs", sortOrder: 4 },
  { code: "HAMA", nameAr: "حماة", nameEn: "Hama", sortOrder: 5 },
  { code: "LATAKIA", nameAr: "اللاذقية", nameEn: "Latakia", sortOrder: 6 },
  { code: "TARTUS", nameAr: "طرطوس", nameEn: "Tartus", sortOrder: 7 },
  { code: "DEIR_EZ_ZOR", nameAr: "دير الزور", nameEn: "Deir Ez-Zor", sortOrder: 8 },
];

export function cityLabel(
  city: { nameAr: string; nameEn: string },
  locale: string
): string {
  return locale.startsWith("ar") ? city.nameAr : city.nameEn;
}

/** Normalize a city name for duplicate detection (trim, collapse spaces, lowercase). */
export function normalizeCityNameForMatch(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

export function cityNamesMatch(
  requestedName: string,
  city: { nameAr: string; nameEn: string }
): boolean {
  const normalized = normalizeCityNameForMatch(requestedName);
  return (
    normalizeCityNameForMatch(city.nameAr) === normalized ||
    normalizeCityNameForMatch(city.nameEn) === normalized
  );
}

/** Stable uppercase code from an English city name (admin-created cities). */
export function deriveCityCode(nameEn: string): string {
  const base = nameEn
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return base.length > 0 ? base : "CITY";
}
