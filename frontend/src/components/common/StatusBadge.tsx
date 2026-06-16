import { useTranslation } from "react-i18next";

import { statusBadgeFallback, statusBadgeStyles } from "../../theme/classes";



type IncidentStatus =

  | "NEW"

  | "IN_PROGRESS"

  | "NEEDS_INFO"

  | "RESOLVED"

  | "CLOSED"

  | "PENDING_ROUTING"

  | "WAITING_PARTS"

  | "WAITING_OTHER_ENTITY"

  | "TRANSFERRED_TO_OTHER_DEPT"

  | "PARTIALLY_PROCESSED"

  | "CANCELLED_BY_CITIZEN"

  | "UNPROCESSABLE"

  | "IN_EXECUTION"

  | "COMPLETED"

  | "DELAYED"

  | "CLOSED_WITHOUT_SOLUTION";



const statusKeys: Record<IncidentStatus, string> = {

  NEW: "incidents.statusNew",

  IN_PROGRESS: "incidents.statusInProgress",

  NEEDS_INFO: "incidents.statusNeedsInfo",

  RESOLVED: "incidents.statusResolved",

  CLOSED: "incidents.statusClosed",

  PENDING_ROUTING: "incidents.statusPendingRouting",

  WAITING_PARTS: "incidents.statusWaitingParts",

  WAITING_OTHER_ENTITY: "incidents.statusWaitingOtherEntity",

  TRANSFERRED_TO_OTHER_DEPT: "incidents.statusTransferredToOtherDept",

  PARTIALLY_PROCESSED: "incidents.statusPartiallyProcessed",

  CANCELLED_BY_CITIZEN: "incidents.statusCancelledByCitizen",

  UNPROCESSABLE: "incidents.statusUnprocessable",

  IN_EXECUTION: "incidents.statusInExecution",

  COMPLETED: "incidents.statusCompleted",

  DELAYED: "incidents.statusDelayed",

  CLOSED_WITHOUT_SOLUTION: "incidents.statusClosedWithoutSolution",

};



const COMPLETED_STATUSES = new Set(["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION"]);

const OPEN_STATUSES = new Set(["NEW", "IN_PROGRESS", "IN_EXECUTION", "DELAYED", "UNPROCESSABLE"]);



const dotTone = {

  success: "text-emerald-600",

  danger: "text-red-500",

  warning: "text-amber-500",

  neutral: "text-text-muted",

} as const;



const dotBg = {

  success: "bg-emerald-500",

  danger: "bg-red-500",

  warning: "bg-amber-500",

  neutral: "bg-text-muted/60",

} as const;



function dotVariant(status: string): keyof typeof dotTone {

  if (COMPLETED_STATUSES.has(status)) return "success";

  if (OPEN_STATUSES.has(status)) return "danger";

  return "warning";

}



export function StatusBadge({

  status,

  variant = "pill",

}: {

  status: string;

  variant?: "pill" | "dot";

}) {

  const { t } = useTranslation();

  const key = status as IncidentStatus;

  const label = statusKeys[key] ? t(statusKeys[key]) : status.replaceAll("_", " ");



  if (variant === "dot") {

    const tone = dotVariant(status);

    return (

      <span className={`inline-flex items-center gap-2 text-xs font-semibold ${dotTone[tone]}`}>

        <span className={`h-2 w-2 rounded-full ${dotBg[tone]}`} aria-hidden />

        {label}

      </span>

    );

  }



  const cls = statusBadgeStyles[key] ?? statusBadgeFallback;



  return (

    <span className={cls} title={label}>

      <span className="status-badge-dot" aria-hidden />

      {label}

    </span>

  );

}

