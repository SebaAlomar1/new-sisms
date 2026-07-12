import type { IncidentPriority, IncidentStatus, Prisma } from "@prisma/client";

/** Terminal states — excluded from resolution-time averages. */
export const TERMINAL_INCIDENT_STATUSES: IncidentStatus[] = [
  "CLOSED",
  "RESOLVED",
  "COMPLETED",
  "CLOSED_WITHOUT_SOLUTION",
  "CANCELLED_BY_CITIZEN",
  "UNPROCESSABLE",
];

/** Statuses that count toward resolution-time averages. */
export const RESOLUTION_AVERAGE_STATUSES: IncidentStatus[] = [
  "RESOLVED",
  "COMPLETED",
  "CLOSED",
  "CLOSED_WITHOUT_SOLUTION",
];

/** Sliding window size for expected / actual resolution estimates. */
export const SIMILAR_RESOLUTION_WINDOW = 5;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type ResolutionDurationRow = {
  startTime: Date | null;
  endTime: Date | null;
  createdAt: Date;
  resolvedAt: Date | null;
};

export type SimilarityBasis = "department" | "category" | "priority";

/** Official SLA vs recent actual average (policy is never auto-updated). */
export type SlaPerformanceVsActual = "better" | "worse" | "on_track";

export function resolutionAverageWhere(
  base: Prisma.IncidentWhereInput = {}
): Prisma.IncidentWhereInput {
  return {
    ...base,
    endTime: { not: null },
    status: { in: RESOLUTION_AVERAGE_STATUSES },
  };
}

export function canCitizenCancel(status: IncidentStatus): boolean {
  return !TERMINAL_INCIDENT_STATUSES.includes(status);
}

export function durationDaysFromRow(row: ResolutionDurationRow): number | null {
  const end = row.endTime ?? row.resolvedAt;
  const start = row.startTime ?? row.createdAt;
  if (!end) return null;
  return (end.getTime() - start.getTime()) / MS_PER_DAY;
}

export function averageDaysFromRows(rows: ResolutionDurationRow[]): number | null {
  if (rows.length === 0) return null;
  let total = 0;
  let count = 0;
  for (const row of rows) {
    const days = durationDaysFromRow(row);
    if (days == null) continue;
    total += days;
    count += 1;
  }
  if (count === 0) return null;
  return Math.round((total / count) * 100) / 100;
}

/**
 * Compare recent actual average to the official SLA target.
 * Tolerance ≈ 1.2 hours so near-equal values count as on track.
 */
export function compareActualToSlaDays(
  actualDays: number | null,
  slaDays: number
): SlaPerformanceVsActual | null {
  if (actualDays == null || !Number.isFinite(slaDays) || slaDays <= 0) return null;
  const eps = 0.05;
  if (actualDays > slaDays + eps) return "worse";
  if (actualDays < slaDays - eps) return "better";
  return "on_track";
}

/** Prefer department+priority, else category+priority, else city+priority. */
export function similarResolutionBasis(input: {
  serviceDepartmentId?: number | null;
  categoryId?: number | null;
}): SimilarityBasis {
  if (input.serviceDepartmentId != null) return "department";
  if (input.categoryId != null) return "category";
  return "priority";
}

export function similarResolutionWhere(input: {
  cityId: number;
  priority: IncidentPriority;
  serviceDepartmentId?: number | null;
  categoryId?: number | null;
  excludeIncidentId?: number;
}): { where: Prisma.IncidentWhereInput; similarity: SimilarityBasis } {
  const similarity = similarResolutionBasis(input);
  const base: Prisma.IncidentWhereInput = {
    cityId: input.cityId,
    priority: input.priority,
  };
  if (similarity === "department") {
    base.serviceDepartmentId = input.serviceDepartmentId!;
  } else if (similarity === "category") {
    base.categoryId = input.categoryId!;
  }
  if (input.excludeIncidentId != null) {
    base.id = { not: input.excludeIncidentId };
  }
  return { where: resolutionAverageWhere(base), similarity };
}

/**
 * Given chronological closures (oldest → newest), emit the sliding-window
 * average after each closure (window = last `windowSize` samples).
 */
export function slidingWindowSeries(
  chronologicalDays: number[],
  windowSize = SIMILAR_RESOLUTION_WINDOW
): { index: number; expectedDays: number; sampleCount: number }[] {
  const out: { index: number; expectedDays: number; sampleCount: number }[] = [];
  for (let i = 0; i < chronologicalDays.length; i++) {
    const start = Math.max(0, i + 1 - windowSize);
    const slice = chronologicalDays.slice(start, i + 1);
    const sum = slice.reduce((a, b) => a + b, 0);
    out.push({
      index: i,
      expectedDays: Math.round((sum / slice.length) * 100) / 100,
      sampleCount: slice.length,
    });
  }
  return out;
}
