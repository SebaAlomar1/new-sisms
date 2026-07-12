import type { IncidentStatus } from "@prisma/client";

/** Closed / resolved outcomes shown under “resolved tickets” KPIs. */
export const STATUS_GROUP_RESOLVED: IncidentStatus[] = [
  "RESOLVED",
  "COMPLETED",
  "CLOSED",
  "CLOSED_WITHOUT_SOLUTION",
];

/** Open work that needs attention — matches dashboard pending/critical KPI. */
export const STATUS_GROUP_PENDING: IncidentStatus[] = [
  "NEW",
  "PENDING_ROUTING",
  "IN_PROGRESS",
  "IN_EXECUTION",
  "NEEDS_INFO",
  "WAITING_PARTS",
  "WAITING_OTHER_ENTITY",
  "DELAYED",
  "UNPROCESSABLE",
  "PARTIALLY_PROCESSED",
  "TRANSFERRED_TO_OTHER_DEPT",
];

export type IncidentStatusGroup = "resolved" | "pending" | "open";

export function statusesForGroup(group: IncidentStatusGroup): IncidentStatus[] {
  if (group === "resolved") return STATUS_GROUP_RESOLVED;
  // "open" and "pending" use the same active-work set for list filtering
  return STATUS_GROUP_PENDING;
}
