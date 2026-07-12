/** Status groups used by dashboard KPI navigation into the incidents list. */
export const STATUS_GROUP_RESOLVED = [
  "RESOLVED",
  "COMPLETED",
  "CLOSED",
  "CLOSED_WITHOUT_SOLUTION",
] as const;

export const STATUS_GROUP_PENDING = [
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
] as const;

export type IncidentStatusGroup = "resolved" | "pending" | "open";

export function isIncidentStatusGroup(value: string | null | undefined): value is IncidentStatusGroup {
  return value === "resolved" || value === "pending" || value === "open";
}
