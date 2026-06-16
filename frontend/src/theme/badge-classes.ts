export const badgeBase =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 type-table-header ring-1 backdrop-blur-sm";

export const statusBadgeStyles = {
  NEW: `${badgeBase} bg-primary-soft text-primary ring-primary/25`,
  IN_PROGRESS: `${badgeBase} bg-accent-soft text-accent ring-accent/25`,
  NEEDS_INFO: `${badgeBase} bg-warning/15 text-warning ring-warning/30`,
  RESOLVED: `${badgeBase} bg-success/15 text-success ring-success/30`,
  CLOSED: `${badgeBase} bg-bg-secondary text-text-muted ring-border`,
  PENDING_ROUTING: `${badgeBase} bg-[color:var(--status-routing-bg)] text-[color:var(--status-routing)] ring-[color:var(--status-routing)]/35`,
  WAITING_PARTS: `${badgeBase} bg-[color:var(--status-parts-bg)] text-[color:var(--status-parts)] ring-[color:var(--status-parts)]/35`,
  WAITING_OTHER_ENTITY: `${badgeBase} bg-[color:var(--status-waiting-bg)] text-[color:var(--status-waiting)] ring-[color:var(--status-waiting)]/35`,
  TRANSFERRED_TO_OTHER_DEPT: `${badgeBase} bg-[color:var(--status-transfer-bg)] text-[color:var(--status-transfer)] ring-[color:var(--status-transfer)]/35`,
  PARTIALLY_PROCESSED: `${badgeBase} bg-[color:var(--status-partial-bg)] text-[color:var(--status-partial)] ring-[color:var(--status-partial)]/35`,
  CANCELLED_BY_CITIZEN: `${badgeBase} bg-[color:var(--status-cancelled-bg)] text-[color:var(--status-cancelled)] ring-[color:var(--status-cancelled)]/35`,
  UNPROCESSABLE: `${badgeBase} bg-[color:var(--status-unprocessable-bg)] text-[color:var(--status-unprocessable)] ring-[color:var(--status-unprocessable)]/35`,
  IN_EXECUTION: `${badgeBase} bg-[color:var(--status-execution-bg)] text-[color:var(--status-execution)] ring-[color:var(--status-execution)]/35`,
  COMPLETED: `${badgeBase} bg-[color:var(--status-completed-bg)] text-[color:var(--status-completed)] ring-[color:var(--status-completed)]/35`,
  DELAYED: `${badgeBase} bg-[color:var(--status-delayed-bg)] text-[color:var(--status-delayed)] ring-[color:var(--status-delayed)]/35`,
  CLOSED_WITHOUT_SOLUTION: `${badgeBase} bg-[color:var(--status-closed-ns-bg)] text-[color:var(--status-closed-ns)] ring-[color:var(--status-closed-ns)]/35`,
} as const;

export const statusBadgeFallback = `${badgeBase} bg-bg-secondary text-text-secondary ring-border`;
