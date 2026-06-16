import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export class AiAnalysisRepository {
  async create(data: Prisma.AiAnalysisCreateInput) {
    return prisma.aiAnalysis.create({
      data,
      include: {
        predictedCategory: true,
        suggestedKb: { select: { id: true, title: true, isPublished: true } },
        duplicateOfOriginal: { select: { id: true, title: true } },
      },
    });
  }

  async findByIncidentId(incidentId: number) {
    return prisma.aiAnalysis.findUnique({
      where: { incidentId },
      include: {
        predictedCategory: true,
        suggestedKb: true,
        duplicateOfOriginal: { select: { id: true, title: true } },
      },
    });
  }
}
