import { cityNamesMatch } from "../domain/cities.js";
import { filterDisplayableCities } from "../domain/city-names.js";
import { prisma } from "../lib/prisma.js";

export class CityRepository {
  async listActive() {
    const rows = await prisma.city.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, code: true, nameAr: true, nameEn: true, region: true, sortOrder: true },
    });
    return filterDisplayableCities(rows);
  }

  async findById(id: number) {
    return prisma.city.findUnique({
      where: { id },
      select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true, isActive: true },
    });
  }

  async findByCode(code: string) {
    return prisma.city.findUnique({
      where: { code },
      select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true, isActive: true },
    });
  }

  async findActiveByRequestedName(requestedName: string) {
    const cities = await prisma.city.findMany({
      where: { isActive: true },
      select: { id: true, nameAr: true, nameEn: true, code: true },
    });
    return filterDisplayableCities(cities).find((city) => cityNamesMatch(requestedName, city)) ?? null;
  }

  async maxSortOrder(): Promise<number> {
    const row = await prisma.city.aggregate({ _max: { sortOrder: true } });
    return row._max.sortOrder ?? 0;
  }

  async create(data: { code: string; nameAr: string; nameEn: string; sortOrder: number }) {
    return prisma.city.create({
      data: { ...data, isActive: true },
      select: { id: true, code: true, nameAr: true, nameEn: true, region: true, sortOrder: true },
    });
  }
}
