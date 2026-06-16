import type { IncidentStatus, Prisma } from "@prisma/client";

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
