import type { IncidentPriority, IncidentStatus, Prisma, Role } from "@prisma/client";
import { adminIncidentWhere, technicianIncidentWhere } from "../domain/incident-access.js";
import {
  statusesForGroup,
  type IncidentStatusGroup,
} from "../domain/incident-status-groups.js";
import { prisma } from "../lib/prisma.js";

export interface IncidentListFilters {
  status?: IncidentStatus;
  /** When set, filters to a dashboard KPI status group (overrides single status). */
  statusGroup?: IncidentStatusGroup;
  priority?: IncidentPriority;
  categoryId?: number;
  serviceDepartmentId?: number;
  search?: string;
  sort?: "newest" | "oldest" | "priority";
  cityId?: number;
}

export interface IncidentListPageParams extends IncidentListFilters {
  page: number;
  pageSize: number;
}

const listInclude = {
  category: true,
  serviceDepartment: { select: { id: true, nameAr: true, nameEn: true, code: true } },
  technician: { select: { id: true, fullName: true } },
  creator: { select: { id: true, fullName: true } },
} as const;

function buildSearchWhere(search?: string): Prisma.IncidentWhereInput | undefined {
  const q = search?.trim();
  if (!q) return undefined;
  const idNum = Number(q);
  if (Number.isInteger(idNum) && idNum > 0) {
    return {
      OR: [{ id: idNum }, { title: { contains: q, mode: "insensitive" } }],
    };
  }
  return { title: { contains: q, mode: "insensitive" } };
}

function listOrderBy(sort?: IncidentListFilters["sort"]): Prisma.IncidentOrderByWithRelationInput[] {
  if (sort === "oldest") return [{ createdAt: "asc" }];
  if (sort === "priority") {
    return [{ priority: "desc" }, { createdAt: "desc" }];
  }
  return [{ createdAt: "desc" }];
}

function mergeWhere(
  base: Prisma.IncidentWhereInput,
  filters: IncidentListFilters
): Prisma.IncidentWhereInput {
  const searchWhere = buildSearchWhere(filters.search);
  const statusFilter =
    filters.statusGroup != null
      ? { status: { in: statusesForGroup(filters.statusGroup) } }
      : filters.status
        ? { status: filters.status }
        : {};
  return {
    ...base,
    ...(filters.cityId != null ? { cityId: filters.cityId } : {}),
    ...statusFilter,
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.serviceDepartmentId ? { serviceDepartmentId: filters.serviceDepartmentId } : {}),
    ...(searchWhere ?? {}),
  };
}

export class IncidentRepository {
  async create(data: Prisma.IncidentCreateInput) {
    return prisma.incident.create({ data });
  }

  async findById(id: number) {
    return prisma.incident.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, fullName: true, email: true, role: true } },
        technician: { select: { id: true, fullName: true, email: true, role: true } },
        category: true,
        serviceDepartment: {
          select: { id: true, code: true, nameAr: true, nameEn: true },
        },
        sla: true,
        aiAnalysis: {
          include: {
            predictedCategory: true,
            suggestedKb: { select: { id: true, title: true, isPublished: true } },
            duplicateOfOriginal: { select: { id: true, title: true } },
          },
        },
      },
    });
  }

  /**
   * Citizen queue (DB role: EMPLOYEE → "مستخدم").
   * Shows active reports they created. Closed reports are surfaced via the
   * shared history endpoint instead, to keep the active queue focused.
   */
  async listForEmployee(userId: string, filters: IncidentListFilters) {
    return prisma.incident.findMany({
      where: mergeWhere({ creatorId: userId }, filters),
      orderBy: listOrderBy(filters.sort),
      include: listInclude,
    });
  }

  async listForTechnician(userId: string, filters: IncidentListFilters) {
    const base = technicianIncidentWhere(userId);
    return prisma.incident.findMany({
      where: mergeWhere(base, filters),
      orderBy: listOrderBy(filters.sort),
      include: {
        ...listInclude,
        creator: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async listForAdmin(filters: IncidentListFilters) {
    const base = adminIncidentWhere();
    return prisma.incident.findMany({
      where: mergeWhere(base, filters),
      orderBy: listOrderBy(filters.sort),
      include: listInclude,
    });
  }

  async listPageForEmployee(userId: string, params: IncidentListPageParams) {
    const where = mergeWhere({ creatorId: userId }, params);
    const [items, total] = await Promise.all([
      prisma.incident.findMany({
        where,
        orderBy: listOrderBy(params.sort),
        include: listInclude,
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      prisma.incident.count({ where }),
    ]);
    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  async listPageForTechnician(userId: string, params: IncidentListPageParams) {
    const where = mergeWhere(technicianIncidentWhere(userId), params);
    const [items, total] = await Promise.all([
      prisma.incident.findMany({
        where,
        orderBy: listOrderBy(params.sort),
        include: {
          ...listInclude,
          creator: { select: { id: true, fullName: true, email: true } },
        },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      prisma.incident.count({ where }),
    ]);
    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  async listPageForAdmin(params: IncidentListPageParams) {
    const where = mergeWhere(adminIncidentWhere(), params);
    const [items, total] = await Promise.all([
      prisma.incident.findMany({
        where,
        orderBy: listOrderBy(params.sort),
        include: listInclude,
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      prisma.incident.count({ where }),
    ]);
    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  /** Lightweight recent list for dashboard widgets (role-scoped, newest first). */
  async listRecentForUser(userId: string, role: Role, limit: number, cityId?: number) {
    const base: Prisma.IncidentWhereInput =
      role === "ADMIN"
        ? adminIncidentWhere()
        : role === "TECHNICIAN"
          ? technicianIncidentWhere(userId)
          : { creatorId: userId };
    const scopeByCity = role !== "TECHNICIAN" && cityId != null;
    return prisma.incident.findMany({
      where: {
        ...base,
        ...(scopeByCity ? { cityId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: listInclude,
    });
  }

  async update(id: number, data: Prisma.IncidentUpdateInput) {
    return prisma.incident.update({ where: { id }, data });
  }

  async findSimilarOpenByTitle(title: string, excludeId?: number) {
    const trimmed = title.trim();
    return prisma.incident.findFirst({
      where: {
        id: excludeId ? { not: excludeId } : undefined,
        status: { notIn: ["CLOSED", "RESOLVED", "COMPLETED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN"] },
        title: { equals: trimmed, mode: "insensitive" },
      },
    });
  }
}
