import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Users } from "lucide-react";
import type { TechnicianPerfRow } from "../../types/dashboard";
import { shortTechnicianName, technicianChartLabelWidth } from "../../utils/shortTechnicianName";
import { ChartGradientDefs } from "./ChartGradients";
import { ChartInsight } from "./ChartInsight";
import { ChartPanel } from "./ChartPanel";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_GRADIENT_IDS, CHART_LAYOUT, useChartTheme } from "./chartTheme";

type TechRow = { name: string; shortName: string; assigned: number; resolved: number };

const ROW_HEIGHT = 44;

export function TechnicianWorkloadChart({ rows }: { rows: TechnicianPerfRow[] }) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const [pick, setPick] = useState<TechRow | null>(null);

  const assignedLabel = t("analytics.assignedSeries");
  const resolvedLabel = t("analytics.resolvedSeries");

  const data = useMemo(
    () =>
      [...rows]
        .sort((a, b) => b.assigned - a.assigned)
        .slice(0, 10)
        .map((r) => ({
          name: r.fullName,
          shortName: shortTechnicianName(r.fullName),
          assigned: r.assigned,
          resolved: r.resolved,
        })),
    [rows]
  );

  const labelWidth = useMemo(() => technicianChartLabelWidth(data.map((d) => d.name)), [data]);
  const chartHeight = Math.max(CHART_LAYOUT.height, data.length * ROW_HEIGHT + 48);
  const hasData = data.length > 0;
  const chartLocaleKey = i18n.language;

  const formatSeriesName = (name: string) => {
    if (name === assignedLabel || name === "assigned") return assignedLabel;
    if (name === resolvedLabel || name === "resolved") return resolvedLabel;
    return name;
  };

  return (
    <ChartPanel
      title={t("analytics.techWorkloadTitle")}
      description={t("analytics.techWorkloadDesc")}
      hint={t("analytics.techWorkloadHint")}
      icon={Users}
      badge={t("analytics.scopeAdmin")}
      empty={!hasData}
      emptyMessage={t("analytics.techWorkloadEmpty")}
      insight={
        pick ? (
          <ChartInsight
            title={pick.name}
            value={`${pick.resolved}/${pick.assigned}`}
            detail={t("analytics.techClickDetail")}
            onClear={() => setPick(null)}
          />
        ) : null
      }
    >
      <div style={{ height: chartHeight }} className="w-full min-h-[280px]" key={`tech-${chartLocaleKey}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 12, right: 20, left: 4, bottom: 8 }}
            barCategoryGap="28%"
          >
            <ChartGradientDefs />
            <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} stroke={theme.grid} horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={theme.axisTick} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="shortName"
              width={labelWidth}
              tick={({ x, y, index }) => {
                const row = data[index];
                if (!row || x == null || y == null) return null;
                return (
                  <foreignObject
                    x={Number(x) - labelWidth + 6}
                    y={Number(y) - 18}
                    width={labelWidth - 12}
                    height={36}
                  >
                    <div
                      className="flex h-full items-center gap-2 border-e border-border/50 pe-2"
                      title={row.name}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[10px] font-bold tabular-nums text-primary">
                        {(index ?? 0) + 1}
                      </span>
                      <span className="line-clamp-2 text-start text-xs font-medium leading-snug text-text-main">
                        {row.shortName}
                      </span>
                    </div>
                  </foreignObject>
                );
              }}
              interval={0}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: theme.cursorFill }}
              content={
                <ChartTooltip formatName={formatSeriesName} formatValue={(v) => String(v)} />
              }
            />
            <Legend
              formatter={(value) => formatSeriesName(String(value))}
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            />
            <Bar
              dataKey="assigned"
              name={assignedLabel}
              fill={`url(#${CHART_GRADIENT_IDS.primary})`}
              radius={[0, CHART_LAYOUT.barRadiusH, CHART_LAYOUT.barRadiusH, 0]}
              filter={theme.shadowFilter}
              barSize={14}
              onClick={(item) => {
                const row = (item as { payload?: TechRow }).payload;
                if (row) setPick(row);
              }}
            />
            <Bar
              dataKey="resolved"
              name={resolvedLabel}
              fill={`url(#${CHART_GRADIENT_IDS.success})`}
              radius={[0, CHART_LAYOUT.barRadiusH, CHART_LAYOUT.barRadiusH, 0]}
              filter={theme.shadowFilter}
              barSize={14}
              onClick={(item) => {
                const row = (item as { payload?: TechRow }).payload;
                if (row) setPick(row);
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartPanel>
  );
}
