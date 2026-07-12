import type { IncidentPriority } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export type SlaPolicyRecord = {
  id: number;
  cityId: number;
  highPriorityDays: number;
  mediumPriorityDays: number;
  lowPriorityDays: number;
  waitPeriodDays: number;
  testModeEnabled: boolean;
  updatedAt: Date;
};

const DEFAULTS = {
  highPriorityDays: 2,
  mediumPriorityDays: 3,
  lowPriorityDays: 7,
  waitPeriodDays: 1,
} as const;

/**
 * Read/write test_mode_enabled via SQL so Test Mode works even if the
 * generated Prisma client has not been refreshed after the migration.
 */
async function readTestModeEnabled(cityId: number): Promise<boolean> {
  const rows = await prisma.$queryRaw<Array<{ test_mode_enabled: boolean }>>`
    SELECT test_mode_enabled FROM sla_settings WHERE city_id = ${cityId} LIMIT 1
  `;
  return Boolean(rows[0]?.test_mode_enabled);
}

async function writeTestModeEnabled(cityId: number, enabled: boolean): Promise<void> {
  await prisma.$executeRaw`
    UPDATE sla_settings SET test_mode_enabled = ${enabled} WHERE city_id = ${cityId}
  `;
}

export class SlaPolicyRepository {
  async getOrCreate(cityId: number): Promise<SlaPolicyRecord> {
    const existing = await prisma.slaPolicy.findUnique({ where: { cityId } });
    if (existing) {
      const testModeEnabled = await readTestModeEnabled(cityId);
      return { ...existing, testModeEnabled };
    }
    const created = await prisma.slaPolicy.create({
      data: { cityId, ...DEFAULTS },
    });
    await writeTestModeEnabled(cityId, false);
    return { ...created, testModeEnabled: false };
  }

  async update(
    cityId: number,
    data: {
      highPriorityDays: number;
      mediumPriorityDays: number;
      lowPriorityDays: number;
      testModeEnabled?: boolean;
    }
  ): Promise<SlaPolicyRecord> {
    const { testModeEnabled, ...days } = data;
    const updated = await prisma.slaPolicy.upsert({
      where: { cityId },
      create: { cityId, ...DEFAULTS, ...days },
      update: days,
    });
    if (testModeEnabled !== undefined) {
      await writeTestModeEnabled(cityId, testModeEnabled);
    }
    const enabled =
      testModeEnabled !== undefined ? testModeEnabled : await readTestModeEnabled(cityId);
    return { ...updated, testModeEnabled: enabled };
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
