import type { IncidentPriority, IncidentStatus, Role } from "@prisma/client";
import { AppError } from "../errors/AppError.js";
import {
  canCitizenCancel,
  compareActualToSlaDays,
  SIMILAR_RESOLUTION_WINDOW,
} from "../domain/incident-analytics.js";
import {
  IncidentRepository,
  type IncidentListFilters,
  type IncidentListPageParams,
} from "../repositories/incident.repository.js";
import { ServiceDepartmentRepository } from "../repositories/service-department.repository.js";
import { CommentRepository } from "../repositories/comment.repository.js";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";
import { AnalyticsRepository } from "../repositories/analytics.repository.js";
import { AiAnalysisService } from "./ai-analysis.service.js";
import { SlaService } from "./sla.service.js";
import type { SlaPolicyService } from "./sla-policy.service.js";
import { AuditService } from "./audit.service.js";
import { UserRepository } from "../repositories/user.repository.js";
import { NotificationService } from "./notification.service.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";
import { broadcastIncidentUpdate } from "./incident-realtime-sync.js";
import { technicianCanAccessIncident } from "../domain/incident-access.js";
import { canTransition } from "../domain/incident-status-machine.js";

export class IncidentService {
  constructor(
    private readonly incidents: IncidentRepository,
    private readonly departments: ServiceDepartmentRepository,
    private readonly comments: CommentRepository,
    private readonly auditLogs: AuditLogRepository,
    private readonly ai: AiAnalysisService,
    private readonly sla: SlaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationService,
    private readonly realtime: IRealTimeEmitter,
    private readonly users: UserRepository,
    private readonly analytics: AnalyticsRepository,
    private readonly slaPolicy: SlaPolicyService
  ) {}

  /**
   * Citizen (DB role: EMPLOYEE) submits a new report.
   * Status starts as NEW (= Pending). No technician and no agency assigned —
   * the approver (DB role: ADMIN = "موظف") picks the agency at approval time.
   */
  async createForEmployee(
    employeeId: string,
    input: { title: string; description: string; location: string; cityId: number }
  ) {
    const classified = await this.ai.classifyForNewIncident(input.title, input.description);

    const incident = await this.incidents.create({
      title: input.title,
      description: input.description,
      location: input.location,
      priority: classified.suggestedPriority,
      status: "NEW",
      category: { connect: { id: classified.predictedCategoryId } },
      creator: { connect: { id: employeeId } },
      city: { connect: { id: input.cityId } },
    });

    await this.ai.persistForIncident(incident.id, classified);
    await this.users.setCityIdIfUnset(employeeId, input.cityId);
    await this.sla.ensureSlaForIncident(incident.id, incident.startTime, incident.priority, incident.cityId);
    await this.audit.logIncidentAction(incident.id, employeeId, "INCIDENT_CREATED", null, incident.title);

    const full = await this.incidents.findById(incident.id);
    if (!full) {
      throw new AppError(500, "Failed to load created incident");
    }

    // Notify the approver pool (ADMIN role = "موظف")
    await this.notifications.onIncidentCreated(full);
    await broadcastIncidentUpdate(this.realtime, this.users, full, employeeId);

    return this.getDetailForUser(incident.id, employeeId, "EMPLOYEE");
  }

  /**
   * Approver (DB role: ADMIN = "موظف") reviews a PENDING report, picks the
   * appropriate agency, and forwards it. The agency's defaultTechnicianId is
   * set as the assignee and status flips to IN_PROGRESS.
   */
  async approveAndForward(
    incidentId: number,
    approverId: string,
    options: { serviceDepartmentId: number }
  ) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (incident.status !== "NEW") {
      throw new AppError(400, "Only pending reports can be approved");
    }

    const targetDeptId = options.serviceDepartmentId;
    if (!targetDeptId) {
      throw new AppError(400, "Target agency is required");
    }
    const dept = await this.departments.findById(targetDeptId);
    if (!dept || !dept.isActive) {
      throw new AppError(400, "Invalid agency");
    }
    if (dept.cityId !== incident.cityId) {
      throw new AppError(400, "Agency does not belong to the incident city");
    }
    if (!dept.defaultTechnicianId) {
      throw new AppError(400, "Agency has no account configured");
    }

    const prevDeptId = incident.serviceDepartmentId;
    const technicianId = dept.defaultTechnicianId;

    await this.incidents.update(incidentId, {
      status: "IN_PROGRESS",
      technician: { connect: { id: technicianId } },
      serviceDepartment: { connect: { id: dept.id } },
    });

    await this.audit.logIncidentAction(
      incidentId,
      approverId,
      "APPROVED_AND_FORWARDED",
      prevDeptId ? String(prevDeptId) : "none",
      `${dept.code} → ${technicianId}`
    );
    await this.audit.logIncidentAction(
      incidentId,
      approverId,
      "STATUS_CHANGE",
      "NEW",
      "IN_PROGRESS"
    );

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    await this.notifications.onIncidentApproved(full, technicianId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, approverId);

    return full;
  }

  /** Approver (ADMIN) or reporter (EMPLOYEE) may override AI-suggested priority on open reports. */
  async updatePriority(
    incidentId: number,
    actorId: string,
    role: Role,
    priority: IncidentPriority
  ) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }

    const locked: IncidentStatus[] = ["CLOSED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN"];
    if (locked.includes(incident.status)) {
      throw new AppError(400, "Cannot change priority on closed incidents");
    }

    if (role === "EMPLOYEE") {
      if (incident.creatorId !== actorId) {
        throw new AppError(403, "Only the reporter can change priority on their incident");
      }
      if (incident.status !== "NEW") {
        throw new AppError(400, "Priority can only be changed before the report is forwarded");
      }
    } else if (role !== "ADMIN") {
      throw new AppError(403, "Only approvers or the reporter can change priority");
    }

    if (incident.priority === priority) {
      return this.getDetailForUser(incidentId, actorId, role);
    }

    const previous = incident.priority;
    await this.incidents.update(incidentId, { priority });
    await this.sla.ensureSlaForIncident(incidentId, incident.startTime, priority, incident.cityId);
    await this.audit.logIncidentAction(
      incidentId,
      actorId,
      "PRIORITY_CHANGE",
      previous,
      priority
    );

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }
    await broadcastIncidentUpdate(this.realtime, this.users, full, actorId);
    return this.getDetailForUser(incidentId, actorId, role);
  }

  /** Citizen (EMPLOYEE) cancels their own open report. */
  async cancelByCitizen(incidentId: number, citizenId: string, cancelReason?: string) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (incident.creatorId !== citizenId) {
      throw new AppError(403, "Only the reporter can cancel this incident");
    }
    if (!canCitizenCancel(incident.status)) {
      throw new AppError(400, "This incident cannot be cancelled in its current state");
    }

    const reason = cancelReason?.trim() || "Cancelled by reporter";
    const now = new Date();
    const prev = incident.status;

    await this.incidents.update(incidentId, {
      status: "CANCELLED_BY_CITIZEN",
      cancelledAt: now,
      cancelReason: reason,
      endTime: null,
      resolvedAt: null,
    });
    await this.audit.logIncidentAction(
      incidentId,
      citizenId,
      "STATUS_CHANGE",
      prev,
      "CANCELLED_BY_CITIZEN"
    );

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }
    await this.notifications.onStatusChanged(full, citizenId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, citizenId);
    return this.getDetailForUser(incidentId, citizenId, "EMPLOYEE");
  }

  async listForUser(userId: string, role: Role, filters: IncidentListFilters) {
    const scoped = role === "TECHNICIAN" ? { ...filters, cityId: undefined } : filters;
    if (role === "ADMIN") {
      return this.incidents.listForAdmin(scoped);
    }
    if (role === "TECHNICIAN") {
      return this.incidents.listForTechnician(userId, scoped);
    }
    return this.incidents.listForEmployee(userId, scoped);
  }

  async listPageForUser(userId: string, role: Role, params: IncidentListPageParams) {
    const scoped = role === "TECHNICIAN" ? { ...params, cityId: undefined } : params;
    if (role === "ADMIN") {
      return this.incidents.listPageForAdmin(scoped);
    }
    if (role === "TECHNICIAN") {
      return this.incidents.listPageForTechnician(userId, scoped);
    }
    return this.incidents.listPageForEmployee(userId, scoped);
  }

  async listRecentForUser(userId: string, role: Role, limit = 8, cityId?: number) {
    const scopedCityId = role === "TECHNICIAN" ? undefined : cityId;
    return this.incidents.listRecentForUser(userId, role, limit, scopedCityId);
  }

  async getDetailForUser(incidentId: number, userId: string, role: Role) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    this.assertIncidentAccess(incident, userId, role);

    const [commentTimeline, auditTimeline, expectedResolution, slaTestMode] = await Promise.all([
      this.comments.listByIncident(incidentId),
      this.auditLogs.listByIncident(incidentId),
      this.buildExpectedResolution(incident),
      this.slaPolicy.isTestModeEnabled(incident.cityId),
    ]);

    const timeline = [
      ...commentTimeline.map((c) => ({
        type: "COMMENT" as const,
        at: c.createdAt,
        payload: c,
      })),
      ...auditTimeline.map((a) => ({
        type: "AUDIT" as const,
        at: a.createdAt,
        payload: a,
      })),
    ].sort((a, b) => a.at.getTime() - b.at.getTime());

    return { incident, timeline, expectedResolution, slaTestMode };
  }

  /**
   * Expected resolution from the last N similar closed incidents (sliding window).
   * Official SLA days come from city policy and are never overwritten here.
   */
  private async buildExpectedResolution(incident: {
    id: number;
    cityId: number;
    priority: IncidentPriority;
    categoryId: number;
    serviceDepartmentId: number | null;
  }) {
    const [similar, slaDays] = await Promise.all([
      this.analytics.similarResolutionStats({
        cityId: incident.cityId,
        priority: incident.priority,
        categoryId: incident.categoryId,
        serviceDepartmentId: incident.serviceDepartmentId,
        excludeIncidentId: incident.id,
        windowSize: SIMILAR_RESOLUTION_WINDOW,
      }),
      this.slaPolicy.daysForPriority(incident.cityId, incident.priority),
    ]);

    return {
      slaDays,
      expectedDays: similar.expectedDays,
      sampleCount: similar.sampleCount,
      windowSize: similar.windowSize,
      similarity: similar.similarity,
      performance: compareActualToSlaDays(similar.expectedDays, slaDays),
    };
  }

  async updateStatus(
    incidentId: number,
    actorId: string,
    role: Role,
    nextStatus: IncidentStatus,
    options?: {
      resolutionSummary?: string;
      testResolutionDays?: number;
      testClosedAt?: string;
    }
  ) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    if (role === "EMPLOYEE") {
      throw new AppError(403, "Citizens cannot change incident status");
    }
    if (role === "ADMIN") {
      throw new AppError(
        403,
        "Approvers must use the approval endpoint; closure is the agency's responsibility"
      );
    }
    if (role === "TECHNICIAN") {
      if (incident.technicianId !== actorId) {
        throw new AppError(403, "This agency is not assigned to the report");
      }
    }
    if (!canTransition(incident.status, nextStatus)) {
      throw new AppError(400, `Invalid status transition ${incident.status} -> ${nextStatus}`);
    }

    const summary = options?.resolutionSummary?.trim();

    const wantsTestOverride =
      options?.testResolutionDays != null || options?.testClosedAt != null;
    let testClosedAt: Date | null = null;
    if (wantsTestOverride) {
      const testMode = await this.slaPolicy.isTestModeEnabled(incident.cityId);
      if (!testMode) {
        throw new AppError(
          400,
          "SLA Test Mode is off. Enable it in SLA settings to set a synthetic resolution time."
        );
      }
      const start = incident.startTime ?? incident.createdAt;
      if (options?.testResolutionDays != null) {
        testClosedAt = new Date(start.getTime() + options.testResolutionDays * 24 * 60 * 60 * 1000);
      } else if (options?.testClosedAt) {
        testClosedAt = new Date(options.testClosedAt);
        if (Number.isNaN(testClosedAt.getTime())) {
          throw new AppError(400, "Invalid testClosedAt timestamp");
        }
        if (testClosedAt.getTime() < start.getTime()) {
          throw new AppError(400, "testClosedAt cannot be before the incident start time");
        }
      }
    }

    const prev = incident.status;
    const data: {
      status: IncidentStatus;
      resolvedAt?: Date | null;
      endTime?: Date | null;
      resolutionSummary?: string;
    } = { status: nextStatus };

    const applyCloseTimes = (fallbackNow: Date) => {
      if (testClosedAt) {
        data.resolvedAt = testClosedAt;
        data.endTime = testClosedAt;
        return;
      }
      data.resolvedAt = fallbackNow;
      data.endTime = fallbackNow;
    };

    if (nextStatus === "RESOLVED" || nextStatus === "COMPLETED") {
      applyCloseTimes(new Date());
      if (summary) data.resolutionSummary = summary;
    }
    if (nextStatus === "CLOSED" || nextStatus === "CLOSED_WITHOUT_SOLUTION") {
      if (summary) {
        data.resolutionSummary = summary;
      }
      if (testClosedAt) {
        applyCloseTimes(new Date());
      } else if (!incident.resolvedAt) {
        applyCloseTimes(new Date());
      } else if (!incident.endTime) {
        data.endTime = incident.resolvedAt;
      }
    }
    if (nextStatus === "IN_PROGRESS" && incident.status === "RESOLVED") {
      data.resolvedAt = null;
      data.endTime = null;
    }
    await this.incidents.update(incidentId, data);
    await this.audit.logIncidentAction(incidentId, actorId, "STATUS_CHANGE", prev, nextStatus);

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    if (nextStatus === "CLOSED" || nextStatus === "CLOSED_WITHOUT_SOLUTION") {
      await this.notifications.onIncidentClosed(full, actorId, summary ?? "No resolution summary provided");
    } else {
      await this.notifications.onStatusChanged(full, actorId);
    }
    await broadcastIncidentUpdate(this.realtime, this.users, full, actorId);

    return full;
  }

  async assignTechnician(incidentId: number, adminId: string, technicianId: string) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) {
      throw new AppError(404, "Incident not found");
    }
    const prevTech = incident.technicianId;
    const prevStatus = incident.status;

    const updateData: {
      technician: { connect: { id: string } };
      status?: typeof incident.status;
    } = {
      technician: { connect: { id: technicianId } },
    };
    if (incident.status === "NEW" && canTransition("NEW", "IN_PROGRESS")) {
      updateData.status = "IN_PROGRESS";
    }

    await this.incidents.update(incidentId, updateData);
    await this.audit.logIncidentAction(incidentId, adminId, "ASSIGNMENT", prevTech ?? "none", technicianId);
    if (updateData.status && updateData.status !== prevStatus) {
      await this.audit.logIncidentAction(
        incidentId,
        adminId,
        "STATUS_CHANGE",
        prevStatus,
        updateData.status
      );
    }

    const full = await this.incidents.findById(incidentId);
    if (!full) {
      throw new AppError(404, "Incident not found");
    }

    await this.notifications.onIncidentAssigned(full, technicianId);
    await broadcastIncidentUpdate(this.realtime, this.users, full, adminId);

    return full;
  }

  assertIncidentAccess(
    incident: { creatorId: string; technicianId: string | null },
    userId: string,
    role: Role
  ): void {
    if (role === "ADMIN") return;
    if (role === "EMPLOYEE" && incident.creatorId === userId) return;
    if (role === "TECHNICIAN" && technicianCanAccessIncident(incident, userId)) return;
    throw new AppError(403, "Forbidden");
  }
}
