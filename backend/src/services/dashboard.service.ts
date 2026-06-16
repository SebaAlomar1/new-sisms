import type { Prisma, Role } from "@prisma/client";
import {
  activeIncidentStatusFilter,
  adminIncidentWhere,
  adminReportingWhere,
  technicianIncidentWhere,
} from "../domain/incident-access.js";
import { AppError } from "../errors/AppError.js";
import { AnalyticsRepository } from "../repositories/analytics.repository.js";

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

export type SlaCityStats = {
  cityId: number;
  averageResolutionDays: number | null;
  resolutionCount: number;
};

export class DashboardService {
  constructor(private readonly analytics: AnalyticsRepository) {}

  /** All incidents (including closed) aggregated by month for the admin monthly chart. */
  async getMonthlyOverview(year: number, cityId: number): Promise<MonthOverviewRow[]> {
    return this.analytics.incidentsMonthlyOverview(year, cityIncidentScope(cityId));
  }

  async getSlaCityStats(cityId: number): Promise<SlaCityStats> {
    const resolution = await this.analytics.resolutionStats(cityIncidentScope(cityId));
    return {
      cityId,
      averageResolutionDays: resolution.averageDays,
      resolutionCount: resolution.count,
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
    ] = await Promise.all([
      this.analytics.countIncidents(reportWhere),
      this.analytics.countSlaBreaches(cityIncidentScope(cityId)),
      this.analytics.averageResolutionDays(cityIncidentScope(cityId)),
      this.analytics.technicianPerformance(cityId),
      this.analytics.incidentsByStatus(reportWhere),
      this.analytics.incidentsCreatedPerDay(reportWhere, 14),
      this.analytics.incidentsByServiceDepartment(reportWhere),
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
