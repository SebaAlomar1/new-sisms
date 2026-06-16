import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LineChart as LineChartIcon, PieChart as PieChartIcon } from "lucide-react";
import type { DayCountRow, StatusCountRow, TechnicianPerfRow } from "../../types/dashboard";
import { incidentStatusLabel } from "../../utils/incidentStatusLabel";
import { mutedText, sectionTitle } from "../../theme/classes";
import { ChartGradientDefs } from "./ChartGradients";
import { ChartInsight } from "./ChartInsight";
import { ChartPanel } from "./ChartPanel";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_LAYOUT, CHART_SERIES, useChartTheme } from "./chartTheme";
import { colorForStatus } from "./statusColors";
import { statusIconFor } from "./statusIcons";
import { TechnicianWorkloadChart } from "./TechnicianWorkloadChart";

type Scope = "admin" | "user" | "technician";

export type DashboardChartsProps = {
  scope: Scope;
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
  technicianPerformance?: TechnicianPerfRow[];
  showTechnicianBar?: boolean;
};

function scopeDescKey(scope: Scope, chart: "status" | "trend") {
  return `analytics.${chart}Desc_${scope}` as const;
}

type PieSlice = { name: string; value: number; status: string };

export function DashboardCharts({
  scope,
  byStatus,
  trend14,
  technicianPerformance = [],
  showTechnicianBar = false,
}: DashboardChartsProps) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const [hoverStatus, setHoverStatus] = useState<string | null>(null);
  const [statusPick, setStatusPick] = useState<PieSlice | null>(null);
  const [trendPick, setTrendPick] = useState<DayCountRow | null>(null);

  const pieData = useMemo(
    () => byStatus.map((row) => ({ name: row.status, value: row.count, status: row.status })),
    [byStatus]
  );

  const pieTotal = useMemo(() => pieData.reduce((sum, row) => sum + row.value, 0), [pieData]);

  const scopeLabel =
    scope === "admin"
      ? t("analytics.scopeAdmin")
      : scope === "user"
        ? t("analytics.scopeUser")
        : t("analytics.scopeTech");

  const chartLocaleKey = i18n.language;

  const formatDay = (day: string) => {
    const d = new Date(`${day}T12:00:00Z`);
    return d.toLocaleDateString(i18n.language, { month: "short", day: "numeric" });
  };

  const statusLabel = (status: string) => incidentStatusLabel(t, status);

  const hasPie = pieData.some((d) => d.value > 0);
  const hasLine = trend14.length > 0;
  const hasBar = showTechnicianBar && technicianPerformance.length > 0;

  const pickTrendDay = (label: unknown) => {
    const day = String(label ?? "");
    const row = trend14.find((d) => d.day === day);
    if (row) setTrendPick(row);
  };

  return (
    <section className="space-y-6" aria-label={t("analytics.sectionTitle")}>
      <div className="space-y-1.5">
        <h2 className={sectionTitle}>{t("analytics.sectionTitle")}</h2>
        <p className={`max-w-3xl text-sm leading-relaxed ${mutedText}`}>{t("analytics.sectionLead")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartPanel
          title={t("analytics.statusTitle")}
          description={t(scopeDescKey(scope, "status"))}
          hint={t("analytics.statusHint")}
          icon={PieChartIcon}
          badge={scopeLabel}
          empty={!hasPie}
          emptyMessage={t("analytics.emptyStatus")}
          insight={
            statusPick ? (
              <StatusInsight
                slice={statusPick}
                total={pieTotal}
                label={statusLabel(statusPick.status)}
                detail={t("analytics.statusClickDetail", {
                  pct: pieTotal > 0 ? Math.round((statusPick.value / pieTotal) * 100) : 0,
                })}
                onClear={() => setStatusPick(null)}
              />
            ) : null
          }
        >
          <div className="h-[300px] w-full min-h-[260px]" key={`pie-${chartLocaleKey}`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <ChartGradientDefs />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={3}
                  stroke="#fff"
                  strokeWidth={2}
                  onClick={(_, i) => setStatusPick(pieData[i] ?? null)}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={colorForStatus(entry.status)}
                      opacity={hoverStatus && hoverStatus !== entry.status ? 0.45 : 1}
                      onMouseEnter={() => setHoverStatus(entry.status)}
                      onMouseLeave={() => setHoverStatus(null)}
                      style={{ cursor: "pointer", filter: "drop-shadow(0 2px 4px rgba(15,23,42,0.12))" }}
                    />
                  ))}
                </Pie>
                <text
                  x="50%"
                  y="45%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={theme.text}
                  style={{ fontSize: 28, fontWeight: 800 }}
                >
                  {pieTotal}
                </text>
                <text
                  x="50%"
                  y="55%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={theme.textMuted}
                  style={{ fontSize: 12, fontWeight: 500 }}
                >
                  {t("analytics.totalCount")}
                </text>
                <Tooltip
                  content={
                    <ChartTooltip
                      formatName={(_, row) =>
                        statusLabel(String((row.payload as PieSlice | undefined)?.status ?? ""))
                      }
                      formatValue={(v) => {
                        const n = Number(v);
                        const pct = pieTotal > 0 ? Math.round((n / pieTotal) * 100) : 0;
                        return `${n} (${pct}%)`;
                      }}
                    />
                  }
                />
                <Legend
                  formatter={(value) => statusLabel(String(value))}
                  wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          title={t("analytics.trendTitle")}
          description={t(scopeDescKey(scope, "trend"))}
          hint={t("analytics.trendHint")}
          icon={LineChartIcon}
          badge={scopeLabel}
          empty={!hasLine}
          emptyMessage={t("analytics.emptyTrend")}
          insight={
            trendPick ? (
              <ChartInsight
                title={formatDay(trendPick.day)}
                value={String(trendPick.count)}
                detail={t("analytics.trendClickDetail")}
                onClear={() => setTrendPick(null)}
              />
            ) : null
          }
        >
          <div className="h-[300px] w-full min-h-[260px]" key={`line-${chartLocaleKey}`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend14}
                margin={CHART_LAYOUT.margins}
                onClick={(state) => pickTrendDay(state?.activeLabel)}
              >
                <ChartGradientDefs />
                <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} stroke={theme.grid} vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={theme.axisTick}
                  tickFormatter={formatDay}
                  interval="preserveStartEnd"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={theme.axisTick}
                  width={40}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ stroke: CHART_SERIES.trend, strokeWidth: 1, strokeDasharray: "4 4" }}
                  content={
                    <ChartTooltip
                      formatValue={(v) => String(v)}
                      formatName={() => t("analytics.createdCount")}
                    />
                  }
                />
                <Legend wrapperStyle={{ fontSize: 12 }} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="count"
                  name={t("analytics.createdCount")}
                  stroke={CHART_SERIES.trend}
                  strokeWidth={CHART_LAYOUT.lineWidth}
                  dot={{
                    r: CHART_LAYOUT.dotRadius,
                    fill: CHART_SERIES.trendDot,
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: CHART_LAYOUT.activeDotRadius,
                    fill: CHART_SERIES.trendDot,
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      {hasBar ? <TechnicianWorkloadChart rows={technicianPerformance} /> : null}
    </section>
  );
}

function StatusInsight({
  slice,
  total,
  label,
  detail,
  onClear,
}: {
  slice: PieSlice;
  total: number;
  label: string;
  detail: string;
  onClear: () => void;
}) {
  const Icon = statusIconFor(slice.status);
  return (
    <ChartInsight
      title={label}
      value={`${slice.value} (${total > 0 ? Math.round((slice.value / total) * 100) : 0}%)`}
      detail={detail}
      icon={<Icon className="h-5 w-5" aria-hidden />}
      onClear={onClear}
    />
  );
}
