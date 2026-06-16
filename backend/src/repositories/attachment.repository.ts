import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class AttachmentRepository {
  async create(data: Prisma.AttachmentCreateInput) {
    return prisma.attachment.create({ data });
  }

  async listByIncident(incidentId: number) {
    return prisma.attachment.findMany({ where: { incidentId }, orderBy: { uploadedAt: "desc" } });
  }

  async findById(id: number) {
    return prisma.attachment.findUnique({ where: { id } });
  }
}
