import type { IncidentPriority } from "@prisma/client";
import { SlaRepository } from "../repositories/sla.repository.js";
import type { SlaPolicyService } from "./sla-policy.service.js";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export class SlaService {
  constructor(
    private readonly sla: SlaRepository,
    private readonly policy: SlaPolicyService
  ) {}

  async computeDueDate(createdAt: Date, priority: IncidentPriority, cityId: number): Promise<Date> {
    const days = await this.policy.daysForPriority(cityId, priority);
    return new Date(createdAt.getTime() + days * MS_PER_DAY);
  }

  async ensureSlaForIncident(
    incidentId: number,
    createdAt: Date,
    priority: IncidentPriority,
    cityId: number
  ) {
    const dueDate = await this.computeDueDate(createdAt, priority, cityId);
    return this.sla.upsertForIncident(incidentId, dueDate);
  }
}
