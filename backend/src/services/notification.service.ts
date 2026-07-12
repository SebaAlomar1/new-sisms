import type { Incident, NotificationType } from "@prisma/client";
import { NotificationRepository } from "../repositories/notification.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

export type RealtimeNotificationPayload = {
  message: string;
  incidentId?: number;
  type: NotificationType;
  sound?: boolean;
};

export class NotificationService {
  constructor(
    private readonly notifications: NotificationRepository,
    private readonly realtime: IRealTimeEmitter,
    private readonly users: UserRepository
  ) {}

  private async sendToUsers(
    userIds: string[],
    message: string,
    type: NotificationType,
    incidentId?: number,
    options?: { sound?: boolean }
  ): Promise<void> {
    const unique = [...new Set(userIds)].filter(Boolean);
    if (unique.length === 0) return;
    await this.notifications.notifyUsers(unique, { message, incidentId, type });
    const payload: RealtimeNotificationPayload = {
      message,
      incidentId,
      type,
      sound: options?.sound !== false,
    };
    for (const uid of unique) {
      this.realtime.emitToUser(uid, "notification:new", payload);
    }
  }

  async onIncidentCreated(incident: Incident): Promise<void> {
    const approverIds = await this.users.listStaffApproverIds();
    await this.sendToUsers(
      approverIds,
      `New incident #${incident.id}: "${incident.title}"`,
      "INCIDENT_CREATED",
      incident.id,
      { sound: true }
    );
    const createdPayload = { incidentId: incident.id, title: incident.title };
    for (const uid of approverIds) {
      this.realtime.emitToUser(uid, "incident:created", createdPayload);
    }
  }

  async onIncidentAssigned(incident: Incident, technicianId: string): Promise<void> {
    await this.sendToUsers(
      [technicianId],
      `Incident #${incident.id} "${incident.title}" was assigned to you.`,
      "ASSIGNED",
      incident.id
    );
  }

  /**
   * Approver forwarded a report to an agency. Notify the citizen (status
   * update) and the agency (new assignment).
   */
  async onIncidentApproved(incident: Incident, technicianId: string): Promise<void> {
    await this.sendToUsers(
      [technicianId],
      `Incident #${incident.id} "${incident.title}" was forwarded to your agency.`,
      "ASSIGNED",
      incident.id,
      { sound: true }
    );
    if (incident.creatorId) {
      await this.sendToUsers(
        [incident.creatorId],
        `Your report #${incident.id} has been approved and forwarded to the responsible agency.`,
        "STATUS_CHANGED",
        incident.id
      );
    }
  }

  /**
   * Agency closed a report with a resolution summary. Notify the citizen
   * (with summary preview) and the approver pool for audit.
   */
  async onIncidentClosed(incident: Incident, actorId: string, summary: string): Promise<void> {
    const preview = summary.length > 160 ? `${summary.slice(0, 157)}…` : summary;
    if (incident.creatorId && incident.creatorId !== actorId) {
      await this.sendToUsers(
        [incident.creatorId],
        `Your report #${incident.id} has been resolved. Summary: ${preview}`,
        "STATUS_CHANGED",
        incident.id,
        { sound: true }
      );
    }
    const approverIds = (await this.users.listStaffApproverIds()).filter((id) => id !== actorId);
    if (approverIds.length > 0) {
      await this.sendToUsers(
        approverIds,
        `Incident #${incident.id} closed by the assigned agency.`,
        "STATUS_CHANGED",
        incident.id
      );
    }
  }

  async onStatusChanged(incident: Incident, actorId: string): Promise<void> {
    const targets = new Set<string>();
    if (incident.creatorId && incident.creatorId !== actorId) {
      targets.add(incident.creatorId);
    }
    if (incident.technicianId && incident.technicianId !== actorId) {
      targets.add(incident.technicianId);
    }
    const approverIds = await this.users.listStaffApproverIds();
    for (const id of approverIds) {
      if (id !== actorId) targets.add(id);
    }
    await this.sendToUsers(
      [...targets],
      `Incident #${incident.id} status is now ${incident.status}.`,
      "STATUS_CHANGED",
      incident.id
    );
  }

  async onNewComment(incident: Incident, authorId: string, preview: string): Promise<void> {
    const targets = new Set<string>();
    if (incident.creatorId !== authorId) targets.add(incident.creatorId);
    if (incident.technicianId && incident.technicianId !== authorId) {
      targets.add(incident.technicianId);
    }
    await this.sendToUsers(
      [...targets],
      `New comment on #${incident.id}: ${preview.slice(0, 120)}`,
      "NEW_COMMENT",
      incident.id
    );
  }

  async onSlaApproaching(incident: Incident, dueDate: Date, targets: string[]): Promise<void> {
    const due = dueDate.toLocaleString();
    await this.sendToUsers(
      targets,
      `SLA reminder: incident #${incident.id} is due by ${due}.`,
      "SLA_WARNING",
      incident.id,
      { sound: true }
    );
  }

  async onEscalation(incident: Incident, message: string, adminIds: string[]): Promise<void> {
    const targets = new Set<string>(adminIds);
    const staffIds = await this.users.listStaffApproverIds();
    for (const id of staffIds) targets.add(id);
    targets.add(incident.creatorId);
    if (incident.technicianId) {
      targets.add(incident.technicianId);
    }
    await this.sendToUsers([...targets], message, "ESCALATION", incident.id, { sound: true });
    this.realtime.emitToIncident(incident.id, "incident:updated", { slaEscalated: true });
  }
}
