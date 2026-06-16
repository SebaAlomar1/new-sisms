/**
 * Public-emergency incident categories used by the AI classifier.
 *
 * Each category mirrors one of the ten concerned-agency departments. The
 * `name` is the stable English identifier stored in the database (so the AI
 * provider, Gemini prompt and filter logic can match it deterministically),
 * `nameAr` is the human-friendly Arabic label, and `hints` is the keyword
 * vocabulary used by `EnhancedRuleBasedAiProvider` when Gemini is unavailable.
 *
 * Legacy IT-centric categories are removed on bootstrap; only these ten
 * department categories remain in the database.
 */
export type PublicEmergencyCategoryCode =
  | "WATER"
  | "ELECTRICITY"
  | "HEALTH"
  | "FIRE"
  | "ROADS"
  | "TELECOM"
  | "ENVIRONMENT"
  | "SAFETY"
  | "DISASTER"
  | "PUBLIC_SERVICES";

export interface PublicEmergencyCategorySeed {
  code: PublicEmergencyCategoryCode;
  /** Stable English name stored in DB. Used by AI matching and as i18n key. */
  name: string;
  nameAr: string;
  description: string;
  hints: { ar: string[]; en: string[] };
}

export const PUBLIC_EMERGENCY_CATEGORIES: PublicEmergencyCategorySeed[] = [
  {
    code: "WATER",
    name: "قسم المياه",
    nameAr: "قسم المياه",
    description: "تسرّب المياه، انقطاعها، تلوّث الشبكة أو الصرف الصحي.",
    hints: {
      ar: [
        "ماء",
        "مياه",
        "تسرب",
        "تسريب",
        "صرف صحي",
        "مجاري",
        "مياه شرب",
        "أنبوب",
        "ماسورة",
        "انفجار خط",
      ],
      en: [
        "water",
        "leak",
        "sewage",
        "sewer",
        "pipe",
        "pipe burst",
        "drinking water",
        "tap",
      ],
    },
  },
  {
    code: "ELECTRICITY",
    name: "قسم الكهرباء",
    nameAr: "قسم الكهرباء",
    description: "انقطاع التيار، شرر، أعمدة سقطت، أو هبوط في الجهد.",
    hints: {
      ar: [
        "كهرباء",
        "تيار كهربائي",
        "انقطاع التيار",
        "انقطاع الكهرباء",
        "عمود كهرباء",
        "سلك كهربائي",
        "صعقة",
        "شرر",
        "محول",
      ],
      en: [
        "electricity",
        "power",
        "blackout",
        "outage",
        "spark",
        "voltage",
        "wire",
        "transformer",
        "electric shock",
      ],
    },
  },
  {
    code: "HEALTH",
    name: "قسم الصحة والإسعاف",
    nameAr: "قسم الصحة والإسعاف",
    description: "حالات طبية طارئة، طلب إسعاف، أو مخاطر صحية عامة.",
    hints: {
      ar: [
        "إسعاف",
        "اسعاف",
        "حالة طبية",
        "مريض",
        "إصابة",
        "نزيف",
        "جرح",
        "مستشفى",
        "حادث طبي",
        "نوبة",
        "تسمم",
      ],
      en: [
        "ambulance",
        "medical",
        "injury",
        "bleeding",
        "patient",
        "first aid",
        "wound",
        "poisoning",
        "hospital",
      ],
    },
  },
  {
    code: "FIRE",
    name: "قسم الحرائق",
    nameAr: "قسم الحرائق",
    description: "حرائق، دخان كثيف، أو تسرّب غاز.",
    hints: {
      ar: [
        "حريق",
        "حرائق",
        "دخان",
        "اشتعال",
        "نار",
        "غاز",
        "تسرب غاز",
        "إطفاء",
        "اطفاء",
        "لهب",
      ],
      en: [
        "fire",
        "smoke",
        "gas leak",
        "burning",
        "flame",
        "flames",
        "blaze",
      ],
    },
  },
  {
    code: "ROADS",
    name: "قسم الطرق والمواصلات",
    nameAr: "قسم الطرق والمواصلات",
    description: "حوادث المرور، تلف الطرق، انقطاع الإشارات الضوئية.",
    hints: {
      ar: [
        "طريق",
        "حادث سير",
        "حادث مروري",
        "إشارة مرور",
        "اشارة",
        "ازدحام",
        "حفرة",
        "مرور",
        "تصادم",
        "شارع",
      ],
      en: [
        "road",
        "traffic",
        "accident",
        "collision",
        "signal",
        "pothole",
        "blocked",
        "street",
      ],
    },
  },
  {
    code: "TELECOM",
    name: "قسم الاتصالات",
    nameAr: "قسم الاتصالات",
    description: "انقطاع الإنترنت، الهاتف الأرضي، أو التغطية الخلوية.",
    hints: {
      ar: [
        "انترنت",
        "إنترنت",
        "هاتف",
        "اتصال",
        "تغطية",
        "شبكة الجوال",
        "خط أرضي",
        "كابل اتصالات",
      ],
      en: [
        "internet",
        "phone",
        "telecom",
        "telephone",
        "mobile",
        "coverage",
        "landline",
        "signal",
      ],
    },
  },
  {
    code: "ENVIRONMENT",
    name: "قسم البيئة والتلوث",
    nameAr: "قسم البيئة والتلوث",
    description: "تلوّث الهواء أو الماء، نفايات مكشوفة، روائح أو ضوضاء.",
    hints: {
      ar: [
        "تلوث",
        "ضوضاء",
        "نفايات",
        "قمامة",
        "بيئة",
        "روائح",
        "أدخنة",
        "صرف صناعي",
      ],
      en: [
        "pollution",
        "noise",
        "garbage",
        "waste",
        "smell",
        "environment",
        "trash",
      ],
    },
  },
  {
    code: "SAFETY",
    name: "قسم الأمن والسلامة",
    nameAr: "قسم الأمن والسلامة",
    description: "نشاط مشبوه، اعتداء، تخريب أو مخاطر سلامة عامة.",
    hints: {
      ar: [
        "مشبوه",
        "سرقة",
        "اعتداء",
        "خطر",
        "تخريب",
        "شغب",
        "أمن",
        "اشتباه",
        "سلامة",
      ],
      en: [
        "suspicious",
        "theft",
        "assault",
        "danger",
        "vandalism",
        "security",
        "burglary",
        "riot",
      ],
    },
  },
  {
    code: "DISASTER",
    name: "قسم الطقس والكوارث الطبيعية",
    nameAr: "قسم الطقس والكوارث الطبيعية",
    description: "فيضانات، عواصف، زلازل، انهيارات أرضية أو سيول.",
    hints: {
      ar: [
        "فيضان",
        "عاصفة",
        "زلزال",
        "انهيار",
        "سيول",
        "ثلج",
        "كارثة",
        "أمطار غزيرة",
        "إعصار",
      ],
      en: [
        "flood",
        "storm",
        "earthquake",
        "landslide",
        "tornado",
        "hurricane",
        "heavy rain",
        "snow",
      ],
    },
  },
  {
    code: "PUBLIC_SERVICES",
    name: "قسم الخدمات العامة",
    nameAr: "قسم الخدمات العامة",
    description: "إنارة شوارع، حدائق، وبلاغات الخدمات العامة الأخرى.",
    hints: {
      ar: [
        "انارة",
        "إنارة",
        "حديقة",
        "بلدية",
        "خدمة عامة",
        "مدرسة",
        "ساحة",
      ],
      en: ["lighting", "park", "municipality", "school", "public space"],
    },
  },
];

/** Default category used when the rules engine cannot identify any hint match. */
export const FALLBACK_CATEGORY_NAME = "قسم الخدمات العامة";

/**
 * Legacy English-only category names that earlier releases of this project
 * created via the old seed/bootstrap. The migration logic in
 * `bootstrap/demoData.ts` renames each of these to the matching Arabic
 * category (preserving FK references) before the cleanup step removes any
 * remaining IT-era categories. Update this map together with
 * `PUBLIC_EMERGENCY_CATEGORIES` if you ever rename a category again.
 */
export const LEGACY_CATEGORY_RENAME_MAP: Record<string, string> = {
  Water: "قسم المياه",
  Electricity: "قسم الكهرباء",
  Health: "قسم الصحة والإسعاف",
  Fire: "قسم الحرائق",
  Roads: "قسم الطرق والمواصلات",
  Telecom: "قسم الاتصالات",
  Environment: "قسم البيئة والتلوث",
  Safety: "قسم الأمن والسلامة",
  Disaster: "قسم الطقس والكوارث الطبيعية",
  "Public Services": "قسم الخدمات العامة",
  // First-generation seeds before the public-emergency rebrand
  Infrastructure: "قسم المياه",
  "Public Safety": "قسم الأمن والسلامة",
};

export const PUBLIC_EMERGENCY_CATEGORY_NAMES: ReadonlySet<string> = new Set(
  PUBLIC_EMERGENCY_CATEGORIES.map((c) => c.name.toLowerCase())
);

/** Returns true if the given category name belongs to the public-emergency set. */
export function isPublicEmergencyCategory(name: string): boolean {
  return PUBLIC_EMERGENCY_CATEGORY_NAMES.has(name.trim().toLowerCase());
}

/** Lookup hints for a category by its DB name. */
export function findHintsByName(
  name: string
): { ar: string[]; en: string[] } | null {
  const target = name.trim().toLowerCase();
  const found = PUBLIC_EMERGENCY_CATEGORIES.find(
    (c) => c.name.toLowerCase() === target
  );
  return found ? found.hints : null;
}
