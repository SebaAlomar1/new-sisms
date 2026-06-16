import type { Incident } from "@prisma/client";
import type { UserRepository } from "../repositories/user.repository.js";
import type { IRealTimeEmitter } from "./realtime/IRealTimeEmitter.js";

export type IncidentUpdatePayload = {
  incidentId: number;
  status: string;
  technicianId: string | null;
};

/** Push list/detail refresh to everyone who should see this incident. */
export async function broadcastIncidentUpdate(
  realtime: IRealTimeEmitter,
  users: UserRepository,
  incident: Pick<Incident, "id" | "status" | "technicianId" | "creatorId">,
  actorId?: string
): Promise<void> {
  const payload: IncidentUpdatePayload = {
    incidentId: incident.id,
    status: incident.status,
    technicianId: incident.technicianId,
  };

  const targets = new Set<string>();
  targets.add(incident.creatorId);
  if (incident.technicianId) targets.add(incident.technicianId);
  const approverIds = await users.listStaffApproverIds();
  for (const id of approverIds) targets.add(id);
  if (actorId) targets.add(actorId);

  for (const uid of targets) {
    realtime.emitToUser(uid, "incident:updated", payload);
  }
  realtime.emitToIncident(incident.id, "incident:updated", payload);
}
