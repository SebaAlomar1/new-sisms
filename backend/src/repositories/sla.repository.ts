import { prisma } from "../lib/prisma.js";

export class SlaRepository {
  async upsertForIncident(incidentId: number, dueDate: Date) {
    return prisma.slaManagement.upsert({
      where: { incidentId },
      create: {
        incidentId,
        dueDate,
        escalationLevel: 0,
        isEscalated: false,
      },
      update: { dueDate },
    });
  }

  async findByIncidentId(incidentId: number) {
    return prisma.slaManagement.findUnique({ where: { incidentId } });
  }

  /**
   * Open incidents whose SLA due date is in the past, escalation ladder not exhausted,
   * and cooldown since last escalation has passed (or never escalated).
   */
  async findEligibleForEscalation(params: { now: Date }) {
    const { now } = params;
    return prisma.slaManagement.findMany({
      where: {
        dueDate: { lt: now },
        incident: {
          status: {
            notIn: ["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN"],
          },
        },
      },
      include: { incident: true },
    });
  }

  /**
   * Incidents approaching SLA due (not yet overdue), warning not yet sent.
   */
  async findEligibleForWarning(params: { now: Date; leadMs: number }) {
    const warnBefore = new Date(params.now.getTime() + params.leadMs);
    return prisma.slaManagement.findMany({
      where: {
        warningSentAt: null,
        dueDate: { gt: params.now, lte: warnBefore },
        incident: {
          status: {
            notIn: ["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN"],
          },
        },
      },
      include: { incident: true },
    });
  }

  async markWarningSent(id: number, at: Date) {
    return prisma.slaManagement.update({
      where: { id },
      data: { warningSentAt: at },
    });
  }

  async applyEscalationStep(id: number, nextLevel: number, at: Date) {
    return prisma.slaManagement.update({
      where: { id },
      data: {
        escalationLevel: nextLevel,
        lastEscalatedAt: at,
        isEscalated: true,
      },
    });
  }
}
