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
import { STATUS_GROUP_PENDING, STATUS_GROUP_RESOLVED } from "../../utils/incidentStatusGroups";

export type DashboardKpiData = {
  totalIncidents: number;
  slaBreaches?: number;
  averageResolutionDays?: number | null;
  byStatus?: StatusCountRow[];
};

function countByStatuses(rows: StatusCountRow[] | undefined, statuses: readonly string[]) {
  const set = new Set(statuses);
  return (rows ?? []).reduce((sum, row) => (set.has(row.status) ? sum + row.count : sum), 0);
}

export function DashboardKpiGrid({
  loading,
  error,
  data,
  incidentsPath,
}: {
  loading: boolean;
  error: unknown;
  data?: DashboardKpiData;
  /** Base path for the role’s incidents list, e.g. `/admin/incidents`. */
  incidentsPath: string;
}) {
  const { t } = useTranslation();

  const resolved = useMemo(
    () => countByStatuses(data?.byStatus, STATUS_GROUP_RESOLVED),
    [data?.byStatus]
  );
  const pendingCritical = useMemo(
    () => countByStatuses(data?.byStatus, STATUS_GROUP_PENDING),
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
    to: string;
  }[] = [
    {
      label: t("dashboard.totalIncidents"),
      value: data.totalIncidents,
      icon: Layers,
      tone: "primary",
      hint: t("dashboard.totalIncidentsHint"),
      to: incidentsPath,
    },
    {
      label: t("dashboard.resolvedTickets"),
      value: resolved,
      icon: CheckCircle2,
      tone: "success",
      hint: t("dashboard.resolvedTicketsHint"),
      to: `${incidentsPath}?statusGroup=resolved`,
    },
    {
      label: t("dashboard.pendingCritical"),
      value: pendingCritical,
      icon: AlertTriangle,
      tone: "warning",
      hint: t("dashboard.pendingCriticalHint"),
      to: `${incidentsPath}?statusGroup=pending`,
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
            to={item.to}
          />
        </StaggerItem>
      ))}
    </StaggerGrid>
  );
}
