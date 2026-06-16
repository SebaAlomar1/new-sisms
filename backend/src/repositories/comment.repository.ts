import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class CommentRepository {
  async listByIncident(incidentId: number) {
    return prisma.comment.findMany({
      where: { incidentId },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { id: true, fullName: true, role: true } } },
    });
  }

  async create(data: Prisma.CommentCreateInput) {
    return prisma.comment.create({
      data,
      include: { user: { select: { id: true, fullName: true, role: true } } },
    });
  }
}
