import type { IncidentPriority } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export type SlaPolicyRecord = {
  id: number;
  cityId: number;
  highPriorityDays: number;
  mediumPriorityDays: number;
  lowPriorityDays: number;
  waitPeriodDays: number;
  updatedAt: Date;
};

const DEFAULTS = {
  highPriorityDays: 2,
  mediumPriorityDays: 3,
  lowPriorityDays: 7,
  waitPeriodDays: 1,
} as const;

export class SlaPolicyRepository {
  async getOrCreate(cityId: number): Promise<SlaPolicyRecord> {
    const existing = await prisma.slaPolicy.findUnique({ where: { cityId } });
    if (existing) return existing;
    return prisma.slaPolicy.create({
      data: { cityId, ...DEFAULTS },
    });
  }

  async update(
    cityId: number,
    data: {
      highPriorityDays: number;
      mediumPriorityDays: number;
      lowPriorityDays: number;
    }
  ): Promise<SlaPolicyRecord> {
    return prisma.slaPolicy.upsert({
      where: { cityId },
      create: { cityId, ...DEFAULTS, ...data },
      update: data,
    });
  }

  daysForPriority(policy: SlaPolicyRecord, priority: IncidentPriority): number {
    switch (priority) {
      case "HIGH":
        return policy.highPriorityDays;
      case "MEDIUM":
        return policy.mediumPriorityDays;
      case "LOW":
        return policy.lowPriorityDays;
      default:
        return policy.mediumPriorityDays;
    }
  }
}
