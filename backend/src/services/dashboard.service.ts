import type { IncidentPriority, Prisma, Role } from "@prisma/client";
import {
  SIMILAR_RESOLUTION_WINDOW,
  compareActualToSlaDays,
  type SimilarityBasis,
  type SlaPerformanceVsActual,
} from "../domain/incident-analytics.js";
import {
  activeIncidentStatusFilter,
  adminReportingWhere,
  technicianIncidentWhere,
} from "../domain/incident-access.js";
import { AppError } from "../errors/AppError.js";
import { AnalyticsRepository } from "../repositories/analytics.repository.js";
import type { SlaPolicyService } from "./sla-policy.service.js";

export type StatusCount = { status: string; count: number };
export type DayCount = { day: string; count: number };
export type MonthOverviewRow = {
  key: string;
  monthIndex: number;
  reported: number;
  resolved: number;
};

export type DepartmentPriorityPerfRow = {
  departmentId: number;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  byPriority: {
    HIGH: { avgDays: number | null; count: number };
    MEDIUM: { avgDays: number | null; count: number };
    LOW: { avgDays: number | null; count: number };
  };
};

function cityIncidentScope(cityId: number): Prisma.IncidentWhereInput {
  return { cityId };
}

export type PriorityExpectedResolution = {
  priority: IncidentPriority;
  /** Official SLA target days — never auto-updated from performance. */
  slaDays: number;
  /** Sliding-window average of recent similar closures. */
  expectedDays: number | null;
  sampleCount: number;
  windowSize: number;
  similarity: SimilarityBasis;
  performance: SlaPerformanceVsActual | null;
};

export type SlaCityStats = {
  cityId: number;
  averageResolutionDays: number | null;
  resolutionCount: number;
  officialSlaDays: {
    highPriorityDays: number;
    mediumPriorityDays: number;
    lowPriorityDays: number;
  };
  slidingWindowByPriority: PriorityExpectedResolution[];
  slidingWindowTrend: {
    at: string;
    expectedDays: number;
    sampleCount: number;
    priority: IncidentPriority;
  }[];
};

export class DashboardService {
  constructor(
    private readonly analytics: AnalyticsRepository,
    private readonly slaPolicy: SlaPolicyService
  ) {}

  /** All incidents (including closed) aggregated by month for the admin monthly chart. */
  async getMonthlyOverview(year: number, cityId: number): Promise<MonthOverviewRow[]> {
    return this.analytics.incidentsMonthlyOverview(year, cityIncidentScope(cityId));
  }

  async getSlaCityStats(
    cityId: number,
    options?: { serviceDepartmentId?: number }
  ): Promise<SlaCityStats> {
    const serviceDepartmentId = options?.serviceDepartmentId;
    const policy = await this.slaPolicy.getPolicy(cityId);
    const scope: Prisma.IncidentWhereInput = {
      ...cityIncidentScope(cityId),
      ...(serviceDepartmentId != null ? { serviceDepartmentId } : {}),
    };
    const resolution = await this.analytics.resolutionStats(scope);
    const priorities: IncidentPriority[] = ["HIGH", "MEDIUM", "LOW"];
    const slidingWindowByPriority = await Promise.all(
      priorities.map(async (priority) => {
        const slaDays =
          priority === "HIGH"
            ? policy.highPriorityDays
            : priority === "MEDIUM"
              ? policy.mediumPriorityDays
              : policy.lowPriorityDays;
        const similar = await this.analytics.similarResolutionStats({
          cityId,
          priority,
          serviceDepartmentId: serviceDepartmentId ?? null,
          windowSize: SIMILAR_RESOLUTION_WINDOW,
        });
        return {
          priority,
          slaDays,
          expectedDays: similar.expectedDays,
          sampleCount: similar.sampleCount,
          windowSize: similar.windowSize,
          similarity: similar.similarity,
          performance: compareActualToSlaDays(similar.expectedDays, slaDays),
        } satisfies PriorityExpectedResolution;
      })
    );
    const slidingWindowTrend = await this.analytics.slidingWindowTrend(cityId, {
      take: 20,
      windowSize: SIMILAR_RESOLUTION_WINDOW,
      serviceDepartmentId,
    });

    return {
      cityId,
      averageResolutionDays: resolution.averageDays,
      resolutionCount: resolution.count,
      officialSlaDays: {
        highPriorityDays: policy.highPriorityDays,
        mediumPriorityDays: policy.mediumPriorityDays,
        lowPriorityDays: policy.lowPriorityDays,
      },
      slidingWindowByPriority,
      slidingWindowTrend,
    };
  }

  async getDashboard(cityId: number) {
    const reportWhere = adminReportingWhere(cityId);
    const [
      totalIncidents,
      slaBreaches,
      avgResolutionDays,
      technicianPerformance,
      byStatus,
      trend14,
      byDepartment,
      slaCityStats,
    ] = await Promise.all([
      this.analytics.countIncidents(reportWhere),
      this.analytics.countSlaBreaches(cityIncidentScope(cityId)),
      this.analytics.averageResolutionDays(cityIncidentScope(cityId)),
      this.analytics.technicianPerformance(cityId),
      this.analytics.incidentsByStatus(reportWhere),
      this.analytics.incidentsCreatedPerDay(reportWhere, 14),
      this.analytics.incidentsByServiceDepartment(reportWhere),
      this.getSlaCityStats(cityId),
    ]);
    return {
      cityId,
      totalIncidents,
      slaBreaches,
      averageResolutionDays: avgResolutionDays,
      technicianPerformance,
      byStatus,
      trend14,
      byDepartment,
      expectedResolution: {
        officialSlaDays: slaCityStats.officialSlaDays,
        slidingWindowByPriority: slaCityStats.slidingWindowByPriority,
        slidingWindowTrend: slaCityStats.slidingWindowTrend,
      },
    };
  }

  async getDepartmentPriorityPerformance(cityId: number): Promise<DepartmentPriorityPerfRow[]> {
    return this.analytics.departmentResolutionByPriority(cityId);
  }

  /** KPIs + charts scoped to the signed-in employee or technician and selected city. */
  async getRoleSummary(userId: string, role: Role, cityId?: number) {
    if (role === "ADMIN") {
      throw new AppError(403, "Admin dashboard is at /api/system/dashboard");
    }
    if (role === "EMPLOYEE" && cityId == null) {
      throw new AppError(400, "cityId is required");
    }
    const where: Prisma.IncidentWhereInput =
      role === "EMPLOYEE"
        ? { creatorId: userId, cityId: cityId! }
        : this.incidentWhereForUser(userId, role);
    const [totalIncidents, slaBreaches, avgResolutionDays, byStatus, trend14] = await Promise.all([
      this.analytics.countIncidents(where),
      this.analytics.countSlaBreaches(where),
      this.analytics.averageResolutionDays(where),
      this.analytics.incidentsByStatus(where),
      this.analytics.incidentsCreatedPerDay(where, 14),
    ]);
    return {
      scope: role === "EMPLOYEE" ? ("employee" as const) : ("technician" as const),
      cityId: cityId ?? null,
      totalIncidents,
      slaBreaches,
      averageResolutionDays: avgResolutionDays,
      byStatus,
      trend14,
    };
  }

  private incidentWhereForUser(userId: string, role: Role): Prisma.IncidentWhereInput {
    if (role === "EMPLOYEE") {
      return { creatorId: userId, status: activeIncidentStatusFilter() };
    }
    if (role === "TECHNICIAN") return technicianIncidentWhere(userId);
    throw new AppError(400, "Unsupported role for summary");
  }
}
