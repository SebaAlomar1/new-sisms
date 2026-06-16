import { prisma } from "../lib/prisma.js";
import { CITIES_SEED } from "../domain/cities.js";
import {
  dedupeCitiesByNormalizedName,
  filterDisplayableCities,
  isDisplayableCity,
  isJunkCityRecord,
  isValidArabicCityName,
} from "../domain/city-names.js";

/** Remove demo / test cities created during development or integration tests. */
export async function cleanupTestCities(): Promise<void> {
  await prisma.city.updateMany({
    where: {
      OR: [
        { code: { startsWith: "TEST_" } },
        { nameAr: "مدينة تجريبية" },
        { nameEn: { startsWith: "Test City", mode: "insensitive" } },
        { nameEn: { startsWith: "Approved City", mode: "insensitive" } },
      ],
    },
    data: { isActive: false },
  });

  const active = await prisma.city.findMany({
    where: { isActive: true },
    select: { id: true, code: true, nameAr: true, nameEn: true },
  });
  const junkIds = active
    .filter((city) => isJunkCityRecord(city) || !isValidArabicCityName(city.nameAr))
    .map((city) => city.id);
  if (junkIds.length > 0) {
    await prisma.city.updateMany({
      where: { id: { in: junkIds } },
      data: { isActive: false },
    });
  }

  await deactivateDuplicateCities();
}

/** Deactivate extra active rows that share the same normalized Arabic name. */
export async function deactivateDuplicateCities(): Promise<number> {
  const active = await prisma.city.findMany({
    where: { isActive: true },
    select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true },
  });
  const displayable = active.filter(isDisplayableCity);
  const unique = dedupeCitiesByNormalizedName(displayable);
  const keepIds = new Set(unique.map((city) => city.id));
  const duplicateIds = displayable.filter((city) => !keepIds.has(city.id)).map((city) => city.id);
  if (duplicateIds.length === 0) return 0;
  await prisma.city.updateMany({
    where: { id: { in: duplicateIds } },
    data: { isActive: false },
  });
  return duplicateIds.length;
}

/** Idempotent upsert of governorates / cities. */
export async function ensureCities(): Promise<Map<string, number>> {
  await cleanupTestCities();

  const byCode = new Map<string, number>();
  for (const city of CITIES_SEED) {
    const row = await prisma.city.upsert({
      where: { code: city.code },
      create: {
        code: city.code,
        nameAr: city.nameAr,
        nameEn: city.nameEn,
        sortOrder: city.sortOrder,
        isActive: true,
      },
      update: {
        nameAr: city.nameAr,
        nameEn: city.nameEn,
        sortOrder: city.sortOrder,
        isActive: true,
      },
    });
    byCode.set(city.code, row.id);
  }
  return byCode;
}
