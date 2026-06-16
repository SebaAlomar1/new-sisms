import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Layers } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { StatusCountRow } from "../../types/dashboard";
import { StatCard } from "../ui/StatCard";
import { StatCardSkeletonGrid } from "../ui/Skeleton";
import { StaggerGrid, StaggerItem } from "../motion/StaggerGrid";
import { textError, dashboardCardGrid } from "../../theme/classes";
import { formatApiError } from "../../utils/formatApiError";

export type DashboardKpiData = {
  totalIncidents: number;
  slaBreaches?: number;
  averageResolutionDays?: number | null;
  byStatus?: StatusCountRow[];
};

const RESOLVED_STATUSES = new Set([
  "RESOLVED",
  "COMPLETED",
  "CLOSED",
  "CLOSED_WITHOUT_SOLUTION",
]);

const PENDING_CRITICAL_STATUSES = new Set([
  "NEW",
  "PENDING_ROUTING",
  "IN_PROGRESS",
  "IN_EXECUTION",
  "NEEDS_INFO",
  "WAITING_PARTS",
  "WAITING_OTHER_ENTITY",
  "DELAYED",
  "UNPROCESSABLE",
]);

function countByStatuses(rows: StatusCountRow[] | undefined, statuses: Set<string>) {
  return (rows ?? []).reduce((sum, row) => (statuses.has(row.status) ? sum + row.count : sum), 0);
}

export function DashboardKpiGrid({
  loading,
  error,
  data,
}: {
  loading: boolean;
  error: unknown;
  data?: DashboardKpiData;
}) {
  const { t } = useTranslation();

  const resolved = useMemo(
    () => countByStatuses(data?.byStatus, RESOLVED_STATUSES),
    [data?.byStatus]
  );
  const pendingCritical = useMemo(
    () => countByStatuses(data?.byStatus, PENDING_CRITICAL_STATUSES),
    [data?.byStatus]
  );

  if (loading) {
    return <StatCardSkeletonGrid count={3} />;
  }
  if (error) {
    return <p className={textError}>{t("analytics.failed", { message: formatApiError(error, t) })}</p>;
  }
  if (!data) return null;

  const items: {
    label: string;
    value: string | number;
    icon: LucideIcon;
    tone: "primary" | "success" | "warning";
    hint: string;
  }[] = [
    {
      label: t("dashboard.totalIncidents"),
      value: data.totalIncidents,
      icon: Layers,
      tone: "primary",
      hint: t("dashboard.totalIncidentsHint"),
    },
    {
      label: t("dashboard.resolvedTickets"),
      value: resolved,
      icon: CheckCircle2,
      tone: "success",
      hint: t("dashboard.resolvedTicketsHint"),
    },
    {
      label: t("dashboard.pendingCritical"),
      value: pendingCritical,
      icon: AlertTriangle,
      tone: "warning",
      hint: t("dashboard.pendingCriticalHint"),
    },
  ];

  return (
    <StaggerGrid className={dashboardCardGrid}>
      {items.map((item) => (
        <StaggerItem key={item.label}>
          <StatCard
            label={item.label}
            value={item.value}
            icon={item.icon}
            tone={item.tone}
            hint={item.hint}
          />
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
