/**
 * Stable codes for the public emergency-response departments
 * ("الأقسام" in the new UX). Each code maps to one default agency account
 * that receives every report routed to that department.
 *
 * Order in this list controls the dropdown order in the citizen report form.
 */
export const ORG_DEPARTMENT_CODES = [
  "WATER",
  "ELECTRICITY",
  "HEALTH",
  "FIRE",
  "ROADS",
  "TELECOM",
  "ENVIRONMENT",
  "SAFETY",
  "DISASTER",
  "PUBLIC_SERVICES",
] as const;

export type OrgDepartmentCode = (typeof ORG_DEPARTMENT_CODES)[number];

/**
 * Codes from previous iterations of the catalogue. Their service_department
 * rows are deactivated on bootstrap so they no longer appear in the report
 * dropdown, but historical incidents remain readable.
 */
export const LEGACY_ORG_DEPARTMENT_CODES = [
  "IT",
  "ADMIN_FINANCE",
  "ENERGY",
  "MAINTENANCE",
  "RECEPTION",
  "SANITATION",
  "NETWORKS",
] as const;

export const ORG_DEPARTMENTS_SEED: {
  code: OrgDepartmentCode;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  technician: {
    fullName: string;
    email: string;
    department: string;
  };
}[] = [
  {
    code: "WATER",
    nameAr: "قسم المياه",
    nameEn: "Water Department",
    sortOrder: 1,
    technician: {
      fullName: "قسم المياه — حساب الجهة",
      email: "agency-water@sisms.local",
      department: "قسم المياه",
    },
  },
  {
    code: "ELECTRICITY",
    nameAr: "قسم الكهرباء",
    nameEn: "Electricity Department",
    sortOrder: 2,
    technician: {
      fullName: "قسم الكهرباء — حساب الجهة",
      email: "agency-electricity@sisms.local",
      department: "قسم الكهرباء",
    },
  },
  {
    code: "HEALTH",
    nameAr: "قسم الصحة والإسعاف",
    nameEn: "Health & Ambulance Department",
    sortOrder: 3,
    technician: {
      fullName: "قسم الصحة والإسعاف — حساب الجهة",
      email: "agency-health@sisms.local",
      department: "قسم الصحة والإسعاف",
    },
  },
  {
    code: "FIRE",
    nameAr: "قسم الحرائق",
    nameEn: "Fire Department",
    sortOrder: 4,
    technician: {
      fullName: "قسم الحرائق — حساب الجهة",
      email: "agency-fire@sisms.local",
      department: "قسم الحرائق",
    },
  },
  {
    code: "ROADS",
    nameAr: "قسم الطرق والمواصلات",
    nameEn: "Roads & Transport Department",
    sortOrder: 5,
    technician: {
      fullName: "قسم الطرق والمواصلات — حساب الجهة",
      email: "agency-roads@sisms.local",
      department: "قسم الطرق والمواصلات",
    },
  },
  {
    code: "TELECOM",
    nameAr: "قسم الاتصالات",
    nameEn: "Telecommunications Department",
    sortOrder: 6,
    technician: {
      fullName: "قسم الاتصالات — حساب الجهة",
      email: "agency-telecom@sisms.local",
      department: "قسم الاتصالات",
    },
  },
  {
    code: "ENVIRONMENT",
    nameAr: "قسم البيئة والتلوث",
    nameEn: "Environment & Pollution Department",
    sortOrder: 7,
    technician: {
      fullName: "قسم البيئة والتلوث — حساب الجهة",
      email: "agency-environment@sisms.local",
      department: "قسم البيئة والتلوث",
    },
  },
  {
    code: "SAFETY",
    nameAr: "قسم الأمن والسلامة",
    nameEn: "Security & Safety Department",
    sortOrder: 8,
    technician: {
      fullName: "قسم الأمن والسلامة — حساب الجهة",
      email: "agency-safety@sisms.local",
      department: "قسم الأمن والسلامة",
    },
  },
  {
    code: "DISASTER",
    nameAr: "قسم الطقس والكوارث الطبيعية",
    nameEn: "Weather & Natural Disasters Department",
    sortOrder: 9,
    technician: {
      fullName: "قسم الطقس والكوارث الطبيعية — حساب الجهة",
      email: "agency-disaster@sisms.local",
      department: "قسم الطقس والكوارث الطبيعية",
    },
  },
  {
    code: "PUBLIC_SERVICES",
    nameAr: "قسم الخدمات العامة",
    nameEn: "Public Services Department",
    sortOrder: 10,
    technician: {
      fullName: "قسم الخدمات العامة — حساب الجهة",
      email: "agency-public-services@sisms.local",
      department: "قسم الخدمات العامة",
    },
  },
];
