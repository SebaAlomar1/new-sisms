import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Timer } from "lucide-react";
import { departmentLabel } from "../../api/hooks/useDepartments";
import { departmentCodeIcon } from "../../domain/department-icons";
import type { DepartmentPriorityPerfRow } from "../../types/dashboard";
import { formatDurationDays } from "../../utils/formatDuration";
import { ChartPanel } from "../analytics/ChartPanel";
import { Skeleton } from "../ui/Skeleton";

function formatDays(
  t: (key: string, opts?: Record<string, unknown>) => string,
  days: number | null,
  count: number
) {
  if (days == null || count === 0) return t("common.notAvailable");
  const daysLabel = formatDurationDays(days, t);
  return t("analytics.avgDaysWithCount", { days: daysLabel, count });
}

export function DepartmentPriorityPerformanceTable({
  rows,
  loading,
  error,
  badge,
}: {
  rows: DepartmentPriorityPerfRow[];
  loading?: boolean;
  error?: boolean;
  badge?: string;
}) {
  const { t, i18n } = useTranslation();

  const sorted = useMemo(
    () => [...rows].sort((a, b) => a.sortOrder - b.sortOrder),
    [rows]
  );

  return (
    <ChartPanel
      title={t("analytics.deptPriorityPerfTitle")}
      description={t("analytics.deptPriorityPerfDesc")}
      hint={t("analytics.deptPriorityPerfHint")}
      icon={Timer}
      badge={badge ?? t("analytics.scopeAdmin")}
      empty={!loading && !error && sorted.length === 0}
      emptyMessage={t("analytics.deptPriorityPerfEmpty")}
    >
      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ) : error ? (
        <p className="py-8 text-center text-sm text-danger">{t("errors.requestFailed")}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60" key={`dept-perf-${i18n.language}`}>
          <table className="min-w-full divide-y divide-border/60 text-sm">
            <thead className="bg-bg-secondary/80">
              <tr>
                <th scope="col" className="px-4 py-3 text-start font-semibold text-text-main">
                  {t("analytics.deptColumn")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold text-text-main">
                  {t("incidents.priorityHigh")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold text-text-main">
                  {t("incidents.priorityMedium")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-semibold text-text-main">
                  {t("incidents.priorityLow")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 bg-surface/60">
              {sorted.map((row) => {
                const Icon = departmentCodeIcon(row.code);
                return (
                  <tr key={row.departmentId} className="hover:bg-primary/5">
                    <td className="px-4 py-3 font-medium text-text-main">
                      <span className="inline-flex items-center gap-2">
                        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                        {departmentLabel(row, i18n.language)}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-text-secondary">
                      {formatDays(t, row.byPriority.HIGH.avgDays, row.byPriority.HIGH.count)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-text-secondary">
                      {formatDays(t, row.byPriority.MEDIUM.avgDays, row.byPriority.MEDIUM.count)}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-text-secondary">
                      {formatDays(t, row.byPriority.LOW.avgDays, row.byPriority.LOW.count)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </ChartPanel>
  );
}
