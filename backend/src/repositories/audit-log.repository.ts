import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class AuditLogRepository {
  async create(data: Prisma.AuditLogCreateInput) {
    return prisma.auditLog.create({ data });
  }

  async listByIncident(incidentId: number) {
    return prisma.auditLog.findMany({
      where: { incidentId },
      orderBy: { createdAt: "asc" },
      include: { actor: { select: { id: true, fullName: true, role: true } } },
    });
  }

  private adminListInclude() {
    return {
      actor: { select: { id: true, fullName: true, email: true, role: true } },
      incident: {
        select: {
          id: true,
          title: true,
          status: true,
          serviceDepartment: { select: { id: true, nameAr: true, nameEn: true, code: true } },
        },
      },
    } as const;
  }

  async listForAdmin(options: { limit: number; offset: number; incidentId?: number }) {
    return prisma.auditLog.findMany({
      where: options.incidentId ? { incidentId: options.incidentId } : undefined,
      orderBy: { createdAt: "desc" },
      take: options.limit,
      skip: options.offset,
      include: this.adminListInclude(),
    });
  }

  async listPageForAdmin(options: { page: number; pageSize: number; incidentId?: number }) {
    const where = options.incidentId ? { incidentId: options.incidentId } : {};
    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (options.page - 1) * options.pageSize,
        take: options.pageSize,
        include: this.adminListInclude(),
      }),
      prisma.auditLog.count({ where }),
    ]);
    return { items, total, page: options.page, pageSize: options.pageSize };
  }
}
