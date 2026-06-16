import { prisma } from "../lib/prisma.js";

export class ServiceDepartmentRepository {
  async listActive(cityId?: number) {
    return prisma.serviceDepartment.findMany({
      where: { isActive: true, ...(cityId != null ? { cityId } : {}) },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        city: { select: { id: true, code: true, nameAr: true, nameEn: true } },
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findById(id: number) {
    return prisma.serviceDepartment.findUnique({
      where: { id },
      include: {
        city: { select: { id: true, code: true, nameAr: true, nameEn: true } },
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async findByCityAndCode(cityId: number, code: string) {
    return prisma.serviceDepartment.findUnique({
      where: { cityId_code: { cityId, code } },
      include: {
        defaultTechnician: { select: { id: true, fullName: true, email: true } },
      },
    });
  }
}
