/** All incident statuses for filter dropdowns — mirrors StatusBadge keys. */
export const INCIDENT_STATUS_FILTER_OPTIONS = [
  { value: "NEW", key: "incidents.statusNew" },
  { value: "IN_PROGRESS", key: "incidents.statusInProgress" },
  { value: "NEEDS_INFO", key: "incidents.statusNeedsInfo" },
  { value: "RESOLVED", key: "incidents.statusResolved" },
  { value: "CLOSED", key: "incidents.statusClosed" },
  { value: "PENDING_ROUTING", key: "incidents.statusPendingRouting" },
  { value: "WAITING_PARTS", key: "incidents.statusWaitingParts" },
  { value: "WAITING_OTHER_ENTITY", key: "incidents.statusWaitingOtherEntity" },
  { value: "TRANSFERRED_TO_OTHER_DEPT", key: "incidents.statusTransferredToOtherDept" },
  { value: "PARTIALLY_PROCESSED", key: "incidents.statusPartiallyProcessed" },
  { value: "CANCELLED_BY_CITIZEN", key: "incidents.statusCancelledByCitizen" },
  { value: "UNPROCESSABLE", key: "incidents.statusUnprocessable" },
  { value: "IN_EXECUTION", key: "incidents.statusInExecution" },
  { value: "COMPLETED", key: "incidents.statusCompleted" },
  { value: "DELAYED", key: "incidents.statusDelayed" },
  { value: "CLOSED_WITHOUT_SOLUTION", key: "incidents.statusClosedWithoutSolution" },
] as const;
