/**
 * Table & data-grid semantic classes — premium incidents table included.
 */

const transition = "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";

export const tableWrap =
  "overflow-hidden rounded-2xl border border-border/80 bg-surface/95 shadow-card backdrop-blur-sm";

export const tableScroll = "max-h-[min(70vh,640px)] overflow-auto";

export const table = "min-w-full divide-y divide-border/80 type-body";

export const tableHead = "sticky top-0 z-10 bg-surface/95 backdrop-blur-md supports-[backdrop-filter]:bg-surface/80";

export const tableHeadCell = "type-table-column-header px-5 py-3 text-center";

export const tableRow = `${transition} hover:bg-primary-soft/35 data-[interactive=true]:cursor-pointer even:bg-[color:var(--table-row-alt)]`;

export const tableCell = "type-body px-5 py-3.5 align-middle text-center text-text-main";

export const premiumTableShell = "incidents-table-shell";

export const premiumTable = "incidents-table";

export const premiumTableHead = "incidents-table__head";

export const premiumTableCell = "incidents-table__cell";

export const premiumTableRow = "incidents-table__row";

export const premiumPageTitle = "incidents-page-title";

export const premiumTitleLink = "incidents-table__title-link";

/** Shared readable title for incident links outside the main incidents grid. */
export const incidentTitleLink = "incident-title";

/** Compact 2-line title for dashboard queue cards. */
export const incidentTitleQueue = "incident-title--queue";

/** Full page / detail heading for an incident title. */
export const incidentTitlePage = "incident-title--page";

export const PREMIUM_COL_CLASS: Record<string, string> = {
  department: "incidents-table__col-dept",
  id: "incidents-table__col-id",
  title: "incidents-table__col-title",
  assignment: "incidents-table__col-assign",
  status: "incidents-table__col-status",
  priority: "incidents-table__col-priority",
  category: "incidents-table__col-category",
  createdAt: "incidents-table__col-created",
  closedAt: "incidents-table__col-closed",
  creator: "incidents-table__col-assign",
  resolution: "incidents-table__col-title",
  actions: "incidents-table__col-actions",
};

export function premiumColClass(key: string, extra = ""): string {
  return `${PREMIUM_COL_CLASS[key] ?? ""} ${extra}`.trim();
}
