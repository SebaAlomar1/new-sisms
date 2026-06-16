import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { StatusCountRow } from "../../types/dashboard";
import { PieChart } from "lucide-react";
import { colorForStatus } from "../analytics/statusColors";
import { statusIconFor } from "../analytics/statusIcons";
import { ChartInsight } from "../analytics/ChartInsight";
import { DashboardWidget } from "./DashboardWidget";
import { dashboardProgressTrack, kpiValue } from "../../theme/classes";
import { incidentStatusLabel } from "../../utils/incidentStatusLabel";

export function StatusOverviewWidget({ byStatus }: { byStatus: StatusCountRow[] }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<StatusCountRow | null>(null);

  const { total, segments, resolvedPct } = useMemo(() => {
    const active = byStatus.filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
    const sum = active.reduce((acc, r) => acc + r.count, 0);
    const resolved = active
      .filter((r) => ["RESOLVED", "COMPLETED", "CLOSED", "CLOSED_WITHOUT_SOLUTION"].includes(r.status))
      .reduce((acc, r) => acc + r.count, 0);
    const pct = sum > 0 ? Math.round((resolved / sum) * 100) : 0;
    return { total: sum, segments: active, resolvedPct: pct };
  }, [byStatus]);

  return (
    <DashboardWidget
      title={t("dashboard.statusOverview")}
      description={t("dashboard.statusOverviewDesc")}
      footnote={t("dashboard.statusOverviewHint")}
      titleIcon={PieChart}
    >
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className={`${kpiValue} mb-0 mt-0 text-4xl`}>{total}</p>
          <p className="mt-1 text-sm text-text-muted">{t("dashboard.activeTickets")}</p>
        </div>
        <span className="rounded-xl border border-success/25 bg-success/10 px-3 py-1.5 text-sm font-bold tabular-nums text-success">
          {resolvedPct}% {t("dashboard.resolvedShare")}
        </span>
      </div>

      <div className={`${dashboardProgressTrack} mb-5 h-3 overflow-hidden shadow-inner`}>
        {segments.map((seg) => {
          const pct = total > 0 ? (seg.count / total) * 100 : 0;
          return (
            <button
              key={seg.status}
              type="button"
              className="h-full transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              style={{
                width: `${pct}%`,
                backgroundColor: colorForStatus(seg.status),
                boxShadow: selected?.status === seg.status ? "inset 0 0 0 2px rgba(255,255,255,0.9)" : undefined,
              }}
              title={`${incidentStatusLabel(t, seg.status)}: ${seg.count}`}
              onClick={() => setSelected(seg)}
              aria-label={incidentStatusLabel(t, seg.status)}
            />
          );
        })}
      </div>

      {selected ? (
        <ChartInsight
          title={incidentStatusLabel(t, selected.status)}
          value={`${selected.count} (${total > 0 ? Math.round((selected.count / total) * 100) : 0}%)`}
          detail={t("dashboard.statusClickDetail")}
          icon={(() => {
            const Icon = statusIconFor(selected.status);
            return <Icon className="h-5 w-5" aria-hidden />;
          })()}
          onClear={() => setSelected(null)}
        />
      ) : null}

      <ul className="mt-4 space-y-2.5">
        {segments.slice(0, 6).map((seg) => {
          const Icon = statusIconFor(seg.status);
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <li key={seg.status}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-bg-secondary/80"
                onClick={() => setSelected(seg)}
              >
                <span className="inline-flex min-w-0 items-center gap-2 text-text-secondary">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${colorForStatus(seg.status)}22`, color: colorForStatus(seg.status) }}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <span className="truncate text-start font-medium">
                    {incidentStatusLabel(t, seg.status)}
                  </span>
                </span>
                <span className="shrink-0 text-end">
                  <span className="block text-base font-bold tabular-nums text-text-main">{seg.count}</span>
                  <span className="text-xs text-text-muted">{pct}%</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </DashboardWidget>
  );
}
