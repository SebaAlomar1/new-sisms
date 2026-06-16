import type { Prisma } from "@prisma/client";
import { AuditLogRepository } from "../repositories/audit-log.repository.js";

export class AuditService {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  async logIncidentAction(
    incidentId: number,
    actorId: string,
    action: string,
    oldValue?: string | null,
    newValue?: string | null
  ): Promise<void> {
    const data: Prisma.AuditLogCreateInput = {
      action,
      oldValue: oldValue ?? undefined,
      newValue: newValue ?? undefined,
      incident: { connect: { id: incidentId } },
      actor: { connect: { id: actorId } },
    };
    await this.auditLogs.create(data);
  }

  listForAdmin(options: { limit: number; offset: number; incidentId?: number }) {
    return this.auditLogs.listForAdmin(options);
  }

  listPageForAdmin(options: { page: number; pageSize: number; incidentId?: number }) {
    return this.auditLogs.listPageForAdmin(options);
  }
}
