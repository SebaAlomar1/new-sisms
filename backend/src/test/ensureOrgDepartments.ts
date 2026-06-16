import {
  LEGACY_ORG_DEPARTMENT_CODES,
} from "../domain/org-departments.js";
import { prisma } from "../lib/prisma.js";
import { ensureDepartmentsForCity } from "../services/city.service.js";
import { ensureCities } from "./ensureCities.js";

/**
 * Seed public emergency-response directorates for every active city.
 * Each directorate belongs to exactly one city; legacy codes are deactivated.
 */
export async function ensureOrgDepartments(): Promise<void> {
  await ensureCities();
  const cities = await prisma.city.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  for (const city of cities) {
    await ensureDepartmentsForCity(city);
  }

  await prisma.serviceDepartment.updateMany({
    where: { city: { isActive: false } },
    data: { isActive: false, defaultTechnicianId: null },
  });

  await prisma.serviceDepartment.updateMany({
    where: { code: { in: [...LEGACY_ORG_DEPARTMENT_CODES] } },
    data: { isActive: false, defaultTechnicianId: null },
  });
}
