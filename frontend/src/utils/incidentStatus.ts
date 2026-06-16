/** Mirrors backend incident-status-machine allowedTransitions. */
export const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  NEW: ["IN_PROGRESS", "PENDING_ROUTING", "CANCELLED_BY_CITIZEN"],
  IN_PROGRESS: [
    "NEEDS_INFO",
    "IN_EXECUTION",
    "WAITING_PARTS",
    "WAITING_OTHER_ENTITY",
    "TRANSFERRED_TO_OTHER_DEPT",
    "PARTIALLY_PROCESSED",
    "DELAYED",
    "RESOLVED",
    "COMPLETED",
    "UNPROCESSABLE",
    "CANCELLED_BY_CITIZEN",
    "CLOSED",
    "CLOSED_WITHOUT_SOLUTION",
  ],
  NEEDS_INFO: ["IN_PROGRESS", "IN_EXECUTION"],
  RESOLVED: ["CLOSED", "CLOSED_WITHOUT_SOLUTION"],
  CLOSED: [],
  PENDING_ROUTING: ["IN_PROGRESS", "IN_EXECUTION", "TRANSFERRED_TO_OTHER_DEPT"],
  WAITING_PARTS: ["IN_EXECUTION", "DELAYED", "PARTIALLY_PROCESSED", "COMPLETED"],
  WAITING_OTHER_ENTITY: ["IN_EXECUTION", "TRANSFERRED_TO_OTHER_DEPT", "DELAYED", "COMPLETED"],
  TRANSFERRED_TO_OTHER_DEPT: ["PENDING_ROUTING", "IN_PROGRESS", "IN_EXECUTION"],
  PARTIALLY_PROCESSED: ["IN_EXECUTION", "WAITING_PARTS", "WAITING_OTHER_ENTITY", "COMPLETED"],
  CANCELLED_BY_CITIZEN: [],
  UNPROCESSABLE: ["CLOSED_WITHOUT_SOLUTION"],
  IN_EXECUTION: [
    "WAITING_PARTS",
    "WAITING_OTHER_ENTITY",
    "PARTIALLY_PROCESSED",
    "DELAYED",
    "RESOLVED",
    "COMPLETED",
    "CLOSED",
    "CLOSED_WITHOUT_SOLUTION",
  ],
  COMPLETED: ["CLOSED"],
  DELAYED: ["IN_EXECUTION", "WAITING_PARTS", "WAITING_OTHER_ENTITY", "COMPLETED", "CLOSED_WITHOUT_SOLUTION"],
  CLOSED_WITHOUT_SOLUTION: [],
};

export const STATUS_DROPDOWN_ORDER: string[] = [
  "PENDING_ROUTING",
  "WAITING_PARTS",
  "WAITING_OTHER_ENTITY",
  "TRANSFERRED_TO_OTHER_DEPT",
  "PARTIALLY_PROCESSED",
  "CANCELLED_BY_CITIZEN",
  "UNPROCESSABLE",
  "IN_EXECUTION",
  "COMPLETED",
  "DELAYED",
  "CLOSED_WITHOUT_SOLUTION",
  "NEW",
  "IN_PROGRESS",
  "NEEDS_INFO",
  "RESOLVED",
  "CLOSED",
];

export function allowedNextStatuses(current: string): string[] {
  return ALLOWED_TRANSITIONS[current] ?? [];
}

/**
 * Next statuses the agency (DB role: TECHNICIAN) may select from a given
 * status. Returns an empty array when the report is closed.
 *
 * For the public-emergency workflow, agencies can move reports across the
 * extended lifecycle states (execution, waiting, partial processing, delayed,
 * completion, and closure states) while keeping legacy transitions valid.
 */
export function statusOptionsForTechnician(current: string): string[] {
  // Citizen reports start as NEW (pending). The approver — not the agency —
  // flips them to IN_PROGRESS via the approval endpoint, so the agency never
  // sees a NEW → IN_PROGRESS choice in its dropdown.
  if (current === "NEW") return [];
  const allowed = allowedNextStatuses(current).filter((s) => s !== "NEW");
  return [...allowed].sort((a, b) => STATUS_DROPDOWN_ORDER.indexOf(a) - STATUS_DROPDOWN_ORDER.indexOf(b));
}
