import type { IncidentStatus } from "@prisma/client";

/**
 * Public emergency-reporting workflow:
 *   NEW (pending approval) -> IN_PROGRESS (forwarded to agency) -> extended operational states -> terminal closure
 *
 * Legacy values (NEEDS_INFO, RESOLVED) are kept transitionable for backward
 * compatibility while supporting richer state tracking.
 */
export const allowedTransitions: Record<IncidentStatus, IncidentStatus[]> = {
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
  PENDING_ROUTING: ["IN_PROGRESS", "IN_EXECUTION", "TRANSFERRED_TO_OTHER_DEPT", "CANCELLED_BY_CITIZEN"],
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

export function canTransition(from: IncidentStatus, to: IncidentStatus): boolean {
  return allowedTransitions[from]?.includes(to) ?? false;
}
