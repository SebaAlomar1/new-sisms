import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Building2 } from "lucide-react";
import { departmentLabel } from "../../api/hooks/useDepartments";
import { departmentCodeIcon } from "../../domain/department-icons";
import type { DepartmentCountRow } from "../../types/dashboard";
import { ChartGradientDefs } from "./ChartGradients";
import { ChartInsight } from "./ChartInsight";
import { ChartPanel } from "./ChartPanel";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_LAYOUT, departmentBarColor, useChartTheme } from "./chartTheme";

export function DepartmentPerformanceChart({ rows }: { rows: DepartmentCountRow[] }) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const [selected, setSelected] = useState<DepartmentCountRow | null>(null);

  const data = useMemo(
    () =>
      [...rows]
        .filter((r) => r.count > 0)
        .sort((a, b) => b.count - a.count)
        .map((r, index) => ({
          ...r,
          index,
          label:
            r.code === "UNASSIGNED"
              ? t("analytics.unassignedDepartment")
              : departmentLabel(r, i18n.language),
        })),
    [rows, i18n.language, t]
  );

  const total = useMemo(() => data.reduce((s, r) => s + r.count, 0), [data]);
  const hasData = data.length > 0;

  return (
    <ChartPanel
      title={t("analytics.departmentPerfTitle")}
      description={t("analytics.departmentPerfDesc")}
      hint={t("analytics.departmentPerfHint")}
      icon={Building2}
      badge={t("analytics.scopeAdmin")}
      empty={!hasData}
      emptyMessage={t("analytics.departmentPerfEmpty")}
      insight={
        selected ? (
          <ChartInsight
            title={departmentLabel(selected, i18n.language)}
            value={String(selected.count)}
            detail={t("analytics.departmentClickDetail", {
              pct: total > 0 ? Math.round((selected.count / total) * 100) : 0,
            })}
            icon={<DeptIcon code={selected.code} className="h-5 w-5" />}
            onClear={() => setSelected(null)}
          />
        ) : null
      }
    >
      <div style={{ height: Math.max(CHART_LAYOUT.height, data.length * 36) }} className="w-full min-h-[260px]" key={`dept-${i18n.language}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ ...CHART_LAYOUT.marginsBarH, left: 4 }}
          >
            <ChartGradientDefs />
            <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} stroke={theme.grid} horizontal={false} />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={theme.axisTick}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={148}
              tick={({ x, y, payload }) => {
                const row = data.find((d) => d.label === payload.value);
                const Icon = departmentCodeIcon(row?.code);
                return (
                  <foreignObject x={Number(x) - 142} y={Number(y) - 12} width={140} height={24}>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                      <span className="truncate">{String(payload.value)}</span>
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
                <ChartTooltip
                  formatName={(name) => name}
                  formatValue={(v) => String(v)}
                />
              }
            />
            <Bar
              dataKey="count"
              name={t("analytics.departmentCount")}
              radius={[0, CHART_LAYOUT.barRadiusH, CHART_LAYOUT.barRadiusH, 0]}
              filter={theme.shadowFilter}
              onClick={(item) => {
                const row = (item as { payload?: DepartmentCountRow }).payload;
                if (row) setSelected(row);
              }}
            >
              {data.map((entry, i) => (
                <Cell
                  key={entry.departmentId ?? entry.code}
                  fill={departmentBarColor(i)}
                  fillOpacity={0.92}
                  stroke={selected?.code === entry.code ? departmentBarColor(i) : "transparent"}
                  strokeWidth={selected?.code === entry.code ? 2 : 0}
                />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                style={{ fill: theme.text, fontSize: 13, fontWeight: 700 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartPanel>
  );
}

function DeptIcon({ code, className }: { code: string; className?: string }) {
  const Icon = departmentCodeIcon(code);
  return <Icon className={className} aria-hidden />;
}
