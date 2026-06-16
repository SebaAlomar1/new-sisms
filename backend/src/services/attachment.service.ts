import type { Express } from "express";
import { AppError } from "../errors/AppError.js";
import type { Role } from "@prisma/client";
import { AttachmentRepository } from "../repositories/attachment.repository.js";
import { IncidentRepository } from "../repositories/incident.repository.js";
import type { IFileStorage } from "./storage/IFileStorage.js";
import { technicianCanAccessIncident } from "../domain/incident-access.js";
import { AuditService } from "./audit.service.js";

export class AttachmentService {
  constructor(
    private readonly attachments: AttachmentRepository,
    private readonly incidents: IncidentRepository,
    private readonly storage: IFileStorage,
    private readonly audit: AuditService
  ) {}

  async add(
    incidentId: number,
    userId: string,
    role: Role,
    file: Express.Multer.File | undefined
  ) {
    if (!file) {
      throw new AppError(400, "File is required");
    }
    if (role === "EMPLOYEE" && !file.mimetype.startsWith("image/")) {
      throw new AppError(400, "Only image files are allowed");
    }
    const incident = await this.incidents.findById(incidentId);
    if (!incident) throw new AppError(404, "Incident not found");
    this.assertAccess(incident, userId, role);
    const saved = await this.storage.saveForIncident(incidentId, file);
    const row = await this.attachments.create({
      filePath: saved.relativePath,
      fileType: saved.mime,
      incident: { connect: { id: incidentId } },
    });
    await this.audit.logIncidentAction(incidentId, userId, "ATTACHMENT_ADDED", null, saved.relativePath);
    return row;
  }

  async list(incidentId: number, userId: string, role: Role) {
    const incident = await this.incidents.findById(incidentId);
    if (!incident) throw new AppError(404, "Incident not found");
    this.assertAccess(incident, userId, role);
    return this.attachments.listByIncident(incidentId);
  }

  async download(attachmentId: number, userId: string, role: Role) {
    const row = await this.attachments.findById(attachmentId);
    if (!row) throw new AppError(404, "Attachment not found");
    const incident = await this.incidents.findById(row.incidentId);
    if (!incident) throw new AppError(404, "Incident not found");
    this.assertAccess(incident, userId, role);
    const file = await this.storage.read(row.filePath);
    return { buffer: file.buffer, mime: row.fileType, filePath: row.filePath };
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
