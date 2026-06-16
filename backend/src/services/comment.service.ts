import { AppError } from "../errors/AppError.js";
import type { Role } from "@prisma/client";
import { CommentRepository } from "../repositories/comment.repository.js";
import { IncidentRepository } from "../repositories/incident.repository.js";
import { technicianCanAccessIncident } from "../domain/incident-access.js";
import { AuditService } from "./audit.service.js";
import { NotificationService } from "./notification.service.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

export class CommentService {
  constructor(
    private readonly comments: CommentRepository,
    private readonly incidents: IncidentRepository,
    private readonly audit: AuditService,
    private readonly notifications: NotificationService,
    private readonly realtime: IRealTimeEmitter
  ) {}

  async list(incidentId: number, userId: string, role: Role) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) throw new AppError(404, "Incident not found");
    this.assertAccess(incident, userId, role);
    return this.comments.listByIncident(incidentId);
  }

  async add(incidentId: number, userId: string, role: Role, text: string) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) throw new AppError(404, "Incident not found");
    this.assertAccess(incident, userId, role);
    const comment = await this.comments.create({
      commentText: text,
      incident: { connect: { id: incidentId } },
      user: { connect: { id: userId } },
    });
    await this.audit.logIncidentAction(incidentId, userId, "COMMENT_ADDED", null, text.slice(0, 200));
    await this.notifications.onNewComment(incident, userId, text);
    this.realtime.emitToIncident(incidentId, "comment:created", { comment });
    return comment;
  }

  private assertAccess(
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
