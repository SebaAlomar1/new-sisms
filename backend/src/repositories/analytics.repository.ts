import type { IncidentPriority, Prisma } from "@prisma/client";
import {
  SIMILAR_RESOLUTION_WINDOW,
  averageDaysFromRows,
  durationDaysFromRow,
  resolutionAverageWhere,
  similarResolutionWhere,
  slidingWindowSeries,
  type SimilarityBasis,
} from "../domain/incident-analytics.js";
import { prisma } from "../lib/prisma.js";

export type SimilarResolutionStats = {
  expectedDays: number | null;
  sampleCount: number;
  windowSize: number;
  similarity: SimilarityBasis;
};

export type SlidingWindowPoint = {
  at: string;
  expectedDays: number;
  sampleCount: number;
  priority: IncidentPriority;
};

export class AnalyticsRepository {
  async countIncidents(where?: Prisma.IncidentWhereInput): Promise<number> {
    return prisma.incident.count({ where: where ?? {} });
  }

  async countIncidentsGlobal(): Promise<number> {
    return prisma.incident.count();
  }

  async countSlaBreaches(incidentWhere?: Prisma.IncidentWhereInput): Promise<number> {
    const base = { isEscalated: true } as const;
    if (!incidentWhere) {
      return prisma.slaManagement.count({ where: base });
    }
    return prisma.slaManagement.count({
      where: { ...base, incident: incidentWhere },
    });
  }

  async averageResolutionDays(where?: Prisma.IncidentWhereInput): Promise<number | null> {
    const rows = await prisma.incident.findMany({
      where: resolutionAverageWhere(where ?? {}),
      select: { startTime: true, endTime: true, createdAt: true, resolvedAt: true },
    });
    return averageDaysFromRows(rows);
  }

  async resolutionStats(where: Prisma.IncidentWhereInput): Promise<{ averageDays: number | null; count: number }> {
    const rows = await prisma.incident.findMany({
      where: resolutionAverageWhere(where),
      select: { startTime: true, endTime: true, createdAt: true, resolvedAt: true },
    });
    return {
      averageDays: averageDaysFromRows(rows),
      count: rows.length,
    };
  }

  /**
   * Sliding-window average of the most recent similar closed incidents
   * (department+priority → category+priority → city+priority). Does not
   * mutate official SLA policy values.
   *
   * Window membership is ordered by real close time (`updatedAt`), not by
   * `endTime`. Test Mode sets a synthetic `endTime` for duration math; ordering
   * by `endTime` would wrongly drop short resolutions from the window.
   */
  async similarResolutionStats(input: {
    cityId: number;
    priority: IncidentPriority;
    serviceDepartmentId?: number | null;
    categoryId?: number | null;
    excludeIncidentId?: number;
    windowSize?: number;
  }): Promise<SimilarResolutionStats> {
    const windowSize = input.windowSize ?? SIMILAR_RESOLUTION_WINDOW;
    const { where, similarity } = similarResolutionWhere(input);
    const rows = await prisma.incident.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: windowSize,
      select: { startTime: true, endTime: true, createdAt: true, resolvedAt: true },
    });
    return {
      expectedDays: averageDaysFromRows(rows),
      sampleCount: rows.length,
      windowSize,
      similarity,
    };
  }

  /**
   * Evolution of the city-wide sliding-window average after each recent closure
   * (useful for dashboards — policy days are never written here).
   */
  async slidingWindowTrend(
    cityId: number,
    options?: {
      take?: number;
      windowSize?: number;
      priority?: IncidentPriority;
      serviceDepartmentId?: number;
    }
  ): Promise<SlidingWindowPoint[]> {
    const take = options?.take ?? 20;
    const windowSize = options?.windowSize ?? SIMILAR_RESOLUTION_WINDOW;
    const where = resolutionAverageWhere({
      cityId,
      ...(options?.priority ? { priority: options.priority } : {}),
      ...(options?.serviceDepartmentId != null
        ? { serviceDepartmentId: options.serviceDepartmentId }
        : {}),
    });
    const rows = await prisma.incident.findMany({
      where,
      // Real close sequence (see similarResolutionStats).
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take,
      select: {
        priority: true,
        startTime: true,
        endTime: true,
        createdAt: true,
        resolvedAt: true,
        updatedAt: true,
      },
    });
    // chronological oldest → newest among the recent sample
    const chronological = [...rows].reverse();
    const days: number[] = [];
    const metas: { at: Date; priority: IncidentPriority }[] = [];
    for (const row of chronological) {
      const d = durationDaysFromRow(row);
      if (d == null) continue;
      days.push(d);
      metas.push({
        at: row.updatedAt,
        priority: row.priority,
      });
    }
    const series = slidingWindowSeries(days, windowSize);
    return series.map((point, i) => ({
      at: metas[i]!.at.toISOString(),
      expectedDays: point.expectedDays,
      sampleCount: point.sampleCount,
      priority: metas[i]!.priority,
    }));
  }

  async technicianPerformance(cityId: number) {
    const approvedDepartments = await prisma.serviceDepartment.findMany({
      where: { cityId, isActive: true, defaultTechnicianId: { not: null } },
      select: { defaultTechnicianId: true },
    });
    const approvedTechIds = approvedDepartments
      .map((d) => d.defaultTechnicianId)
      .filter((id): id is string => Boolean(id));
    if (approvedTechIds.length === 0) return [];

    const techs = await prisma.user.findMany({
      where: { role: "TECHNICIAN", id: { in: approvedTechIds } },
      select: { id: true, fullName: true },
    });
    const results = [];
    for (const t of techs) {
      const assigned = await prisma.incident.count({ where: { technicianId: t.id, cityId } });
      const resolved = await prisma.incident.count({
        where: {
          technicianId: t.id,
          cityId,
          status: { in: ["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION"] },
        },
      });
      results.push({ technicianId: t.id, fullName: t.fullName, assigned, resolved });
    }
    return results;
  }

  async incidentsByStatus(where: Prisma.IncidentWhereInput) {
    const rows = await prisma.incident.groupBy({
      by: ["status"],
      where,
      _count: { _all: true },
    });
    return rows.map((r) => ({ status: r.status, count: r._count._all }));
  }

  /**
   * Counts incidents grouped by their concerned-agency department. Rows are
   * enriched with the department's `code`, `nameAr`, `nameEn`, and `sortOrder`
   * so the frontend can render a localized horizontal bar chart without a
   * second round trip. Incidents that have not been routed yet
   * (`serviceDepartmentId IS NULL`) are returned as a synthetic row with
   * `departmentId === null` so admins can see the unassigned backlog at a
   * glance — that is the bucket they most often need to act on.
   */
  async incidentsByServiceDepartment(where?: Prisma.IncidentWhereInput) {
    const baseWhere = where ?? {};
    const grouped = await prisma.incident.groupBy({
      by: ["serviceDepartmentId"],
      where: baseWhere,
      _count: { _all: true },
    });

    const knownIds = grouped
      .map((g) => g.serviceDepartmentId)
      .filter((id): id is number => id !== null);

    const departments =
      knownIds.length === 0
        ? []
        : await prisma.serviceDepartment.findMany({
            where: { id: { in: knownIds } },
            select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true },
          });

    const deptById = new Map(departments.map((d) => [d.id, d]));

    const rows = grouped.map((g) => {
      if (g.serviceDepartmentId === null) {
        return {
          departmentId: null as number | null,
          code: "UNASSIGNED" as string,
          nameAr: "غير معيّن",
          nameEn: "Unassigned",
          sortOrder: 9999,
          count: g._count._all,
        };
      }
      const meta = deptById.get(g.serviceDepartmentId);
      return {
        departmentId: g.serviceDepartmentId,
        code: meta?.code ?? `DEPT_${g.serviceDepartmentId}`,
        nameAr: meta?.nameAr ?? `قسم ${g.serviceDepartmentId}`,
        nameEn: meta?.nameEn ?? `Department ${g.serviceDepartmentId}`,
        sortOrder: meta?.sortOrder ?? 0,
        count: g._count._all,
      };
    });

    return rows.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.sortOrder - b.sortOrder;
    });
  }

  /** Last `days` calendar days (UTC date keys), inclusive of today. */
  async incidentsCreatedPerDay(where: Prisma.IncidentWhereInput, days: number) {
    const end = new Date();
    end.setUTCHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    start.setUTCHours(0, 0, 0, 0);

    const rows = await prisma.incident.findMany({
      where: { ...where, createdAt: { gte: start, lte: end } },
      select: { createdAt: true },
    });

    const keys: string[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      keys.push(d.toISOString().slice(0, 10));
    }
    const counts = new Map<string, number>(keys.map((k) => [k, 0]));
    for (const r of rows) {
      const k = r.createdAt.toISOString().slice(0, 10);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return keys.map((day) => ({ day, count: counts.get(day) ?? 0 }));
  }

  /** Reported (by createdAt) and resolved (by resolvedAt) counts per calendar month (UTC). */
  async incidentsMonthlyOverview(year: number, where: Prisma.IncidentWhereInput = {}) {
    const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
    const end = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0, 0));
    const monthKeys = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;

    const buckets = monthKeys.map((key, monthIndex) => ({
      key,
      monthIndex,
      reported: 0,
      resolved: 0,
    }));

    const [createdRows, resolvedRows] = await Promise.all([
      prisma.incident.findMany({
        where: { ...where, createdAt: { gte: start, lt: end } },
        select: { createdAt: true },
      }),
      prisma.incident.findMany({
        where: { ...where, resolvedAt: { gte: start, lt: end, not: null } },
        select: { resolvedAt: true },
      }),
    ]);

    for (const row of createdRows) {
      buckets[row.createdAt.getUTCMonth()]!.reported += 1;
    }
    for (const row of resolvedRows) {
      if (!row.resolvedAt) continue;
      buckets[row.resolvedAt.getUTCMonth()]!.resolved += 1;
    }

    return buckets;
  }

  /** Average resolution time (days) per directorate and priority within a city. */
  async departmentResolutionByPriority(cityId: number) {
    const priorities: IncidentPriority[] = ["HIGH", "MEDIUM", "LOW"];

    const departments = await prisma.serviceDepartment.findMany({
      where: { cityId, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, code: true, nameAr: true, nameEn: true, sortOrder: true },
    });

    const rows = [];
    for (const dept of departments) {
      const byPriority: Record<
        IncidentPriority,
        { avgDays: number | null; count: number }
      > = {
        HIGH: { avgDays: null, count: 0 },
        MEDIUM: { avgDays: null, count: 0 },
        LOW: { avgDays: null, count: 0 },
      };

      for (const priority of priorities) {
        const incidents = await prisma.incident.findMany({
          where: resolutionAverageWhere({
            cityId,
            serviceDepartmentId: dept.id,
            priority,
          }),
          select: { startTime: true, endTime: true, createdAt: true, resolvedAt: true },
        });
        byPriority[priority].count = incidents.length;
        if (incidents.length > 0) {
          const totalDays = incidents.reduce((sum, row) => {
            const end = row.endTime ?? row.resolvedAt!;
            const start = row.startTime ?? row.createdAt;
            const ms = end.getTime() - start.getTime();
            return sum + ms / (1000 * 60 * 60 * 24);
          }, 0);
          byPriority[priority].avgDays = Math.round((totalDays / incidents.length) * 10) / 10;
        }
      }

      rows.push({
        departmentId: dept.id,
        code: dept.code,
        nameAr: dept.nameAr,
        nameEn: dept.nameEn,
        sortOrder: dept.sortOrder,
        byPriority,
      });
    }

    return rows;
  }
}
