import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, ShieldCheck } from "lucide-react";
import { ChartGradientDefs } from "../analytics/ChartGradients";
import { ChartInsight } from "../analytics/ChartInsight";
import { ChartTooltip } from "../analytics/ChartTooltip";
import { CHART_LAYOUT, CHART_SERIES, useChartTheme } from "../analytics/chartTheme";
import type { DayCountRow } from "../../types/dashboard";
import { palette } from "../../theme/colors";
import { DashboardWidget } from "./DashboardWidget";

type SlaSummaryWidgetProps = {
  totalIncidents: number;
  slaBreaches: number;
  averageResolutionDays: number | null;
  trend14?: DayCountRow[];
};

export function SlaSummaryWidget({
  totalIncidents,
  slaBreaches,
  averageResolutionDays,
  trend14 = [],
}: SlaSummaryWidgetProps) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const [dayPick, setDayPick] = useState<DayCountRow | null>(null);

  const compliant = Math.max(totalIncidents - slaBreaches, 0);
  const compliancePct = totalIncidents > 0 ? Math.round((compliant / totalIncidents) * 100) : 100;

  const formatDay = (day: string) => {
    const d = new Date(`${day}T12:00:00Z`);
    return d.toLocaleDateString(i18n.language, { month: "short", day: "numeric" });
  };

  const hasTrend = trend14.some((d) => d.count > 0);

  const cumulative = useMemo(() => {
    let sum = 0;
    return trend14.map((row) => {
      sum += row.count;
      return { ...row, cumulative: sum };
    });
  }, [trend14]);

  return (
    <DashboardWidget
      title={t("dashboard.slaSummary")}
      description={t("dashboard.slaSummaryDesc")}
      footnote={t("dashboard.slaSummaryHint")}
      titleIcon={ShieldCheck}
    >
      <div
        className="mb-5 rounded-2xl p-5 text-white shadow-[0_8px_24px_rgba(26,74,115,0.25)]"
        style={{ background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.brand.interactive} 55%, ${palette.accent} 100%)` }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-white/85">
              {t("dashboard.slaCompliance")}
            </p>
            <p className="mt-1 text-4xl font-extrabold tabular-nums">{compliancePct}%</p>
          </div>
          <ShieldCheck className="h-9 w-9 text-white/90" aria-hidden />
        </div>
        <p className="mt-3 text-sm text-white/85">
          {compliant} {t("admin.slaCompliant")} · {slaBreaches} {t("admin.slaBreached")}
        </p>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
        <span className="inline-flex items-center gap-2 font-semibold text-text-secondary">
          <Clock className="h-5 w-5 text-primary" aria-hidden />
          {t("dashboard.avgResolution")}
        </span>
        <span className="text-lg font-bold tabular-nums text-text-main">
          {averageResolutionDays == null
            ? t("common.notAvailable")
            : t("dashboard.daysShort", { value: averageResolutionDays.toFixed(1), count: averageResolutionDays })}
        </span>
      </div>

      {dayPick ? (
        <ChartInsight
          title={formatDay(dayPick.day)}
          value={String(dayPick.count)}
          detail={t("dashboard.slaDayClickDetail")}
          onClear={() => setDayPick(null)}
        />
      ) : null}

      <div className="mt-2 rounded-xl border border-border/40 bg-bg-secondary/35 p-2 sm:p-3">
        <p className="mb-2 px-1 text-xs font-semibold text-text-muted">{t("dashboard.slaTimelineTitle")}</p>
        {hasTrend ? (
          <div className="h-36 w-full sm:h-40" key={`sla-trend-${i18n.language}`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={cumulative}
                margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                onClick={(state) => {
                  const day = String(state?.activeLabel ?? "");
                  const row = trend14.find((d) => d.day === day);
                  if (row) setDayPick(row);
                }}
              >
                <ChartGradientDefs />
                <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} stroke={theme.grid} vertical={false} />
                <XAxis
                  dataKey="day"
                  tickFormatter={formatDay}
                  tick={{ ...theme.axisTick, fontSize: 10 }}
                  interval="preserveStartEnd"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ ...theme.axisTick, fontSize: 10 }}
                  width={32}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      formatName={() => t("dashboard.slaTimelineSeries")}
                      formatValue={(v) => String(v)}
                    />
                  }
                  labelFormatter={(label) => formatDay(String(label))}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name={t("dashboard.slaTimelineSeries")}
                  stroke={CHART_SERIES.slaLine}
                  strokeWidth={CHART_LAYOUT.lineWidth}
                  dot={{ r: 3, fill: CHART_SERIES.slaLine, stroke: "#fff", strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-text-muted">{t("dashboard.slaTimelineEmpty")}</p>
        )}
        <p className="mt-2 text-center text-xs leading-relaxed text-text-muted">
          {t("dashboard.slaTimelineCaption")}
        </p>
      </div>
    </DashboardWidget>
  );
}
