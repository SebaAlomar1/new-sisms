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
import { BarChart3 } from "lucide-react";
import { useMonthlyIncidentsOverview } from "../../api/hooks/useSystem";
import type { MonthOverviewRow } from "../../types/dashboard";
import { ChartGradientDefs } from "../analytics/ChartGradients";
import { ChartInsight } from "../analytics/ChartInsight";
import { ChartTooltip } from "../analytics/ChartTooltip";
import { CHART_GRADIENT_IDS, CHART_LAYOUT, useChartTheme } from "../analytics/chartTheme";
import { Skeleton } from "../ui/Skeleton";
import {
  ALL_MONTHS,
  CHART_YEAR_OPTIONS,
  ChartPeriodFilter,
  defaultChartYear,
  type MonthFilter,
} from "./ChartPeriodFilter";
import { DashboardWidget } from "./DashboardWidget";

export function IncidentsOverviewChart({ cityId }: { cityId: number | null }) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const [year, setYear] = useState(defaultChartYear);
  const [month, setMonth] = useState<MonthFilter>(ALL_MONTHS);
  const [picked, setPicked] = useState<MonthOverviewRow | null>(null);

  const monthlyQuery = useMonthlyIncidentsOverview(year, cityId);
  const allMonths = (monthlyQuery.data ?? []) as MonthOverviewRow[];

  const chartData = useMemo(
    () => (month === ALL_MONTHS ? allMonths : allMonths.filter((m) => m.key === month)),
    [allMonths, month]
  );

  const monthLabel = (key: string) => t(`dashboard.months.${key}`);

  const monthShortLabel = (monthIndex: number) =>
    new Date(year, monthIndex, 1).toLocaleDateString(i18n.language, { month: "short" });

  const totals = useMemo(
    () =>
      chartData.reduce(
        (acc, row) => ({
          reported: acc.reported + row.reported,
          resolved: acc.resolved + row.resolved,
        }),
        { reported: 0, resolved: 0 }
      ),
    [chartData]
  );

  const hasData = chartData.some((row) => row.reported > 0 || row.resolved > 0);
  const isSingleMonth = month !== ALL_MONTHS;
  const chartHeight = isSingleMonth ? 260 : 320;

  const resetFilters = () => {
    setPicked(null);
  };

  return (
    <DashboardWidget
      title={t("dashboard.incidentsOverview")}
      description={t("dashboard.incidentsOverviewDesc")}
      footnote={t("dashboard.incidentsOverviewHint")}
      titleIcon={BarChart3}
      titleExtra={
        <ChartPeriodFilter
          year={year}
          month={month}
          years={[...CHART_YEAR_OPTIONS]}
          onYearChange={(y) => {
            setYear(y);
            resetFilters();
          }}
          onMonthChange={(m) => {
            setMonth(m);
            resetFilters();
          }}
        />
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs font-medium text-text-muted">
        <span className="inline-flex items-center gap-2 rounded-full bg-bg-secondary px-3 py-1.5 ring-1 ring-border/60">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#8BB8DB]" aria-hidden />
          {t("dashboard.reported")}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-bg-secondary px-3 py-1.5 ring-1 ring-border/60">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden />
          {t("dashboard.resolved")}
        </span>
      </div>

      {monthlyQuery.isLoading || cityId == null ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="col-span-2 h-20 rounded-xl sm:col-span-1" />
          </div>
          <Skeleton className="h-[320px] rounded-xl" />
        </div>
      ) : monthlyQuery.isError ? (
        <p className="py-10 text-center text-sm text-danger">{t("errors.requestFailed")}</p>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/60 bg-surface/80 px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-text-muted">{t("dashboard.periodReportedTotal")}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-text-main">{totals.reported}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-surface/80 px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-text-muted">{t("dashboard.periodResolvedTotal")}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-primary">{totals.resolved}</p>
            </div>
            <div className="col-span-2 rounded-xl border border-border/60 bg-primary/5 px-4 py-3 shadow-sm sm:col-span-1">
              <p className="text-xs font-medium text-text-muted">{t("dashboard.periodShown")}</p>
              <p className="mt-1 text-sm font-semibold text-text-main">
                {isSingleMonth ? monthLabel(month) : t("dashboard.allMonths")} · {year}
              </p>
            </div>
          </div>

          {picked ? (
            <ChartInsight
              title={monthLabel(picked.key)}
              value={`${picked.reported} / ${picked.resolved}`}
              detail={t("dashboard.monthClickDetail")}
              onClear={() => setPicked(null)}
            />
          ) : null}

          {hasData ? (
            <div
              className="w-full rounded-xl border border-border/40 bg-bg-secondary/35 p-2 sm:p-4"
              style={{ height: chartHeight }}
              key={`overview-${i18n.language}-${year}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  barGap={isSingleMonth ? 12 : 4}
                  barCategoryGap={isSingleMonth ? "36%" : "18%"}
                  margin={{ ...CHART_LAYOUT.margins, bottom: isSingleMonth ? 20 : 28 }}
                >
                  <ChartGradientDefs />
                  <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} vertical={false} stroke={theme.grid} />
                  <XAxis
                    dataKey="key"
                    tickFormatter={(key) => {
                      const row = chartData.find((m) => m.key === key);
                      return row ? monthShortLabel(row.monthIndex) : monthLabel(String(key));
                    }}
                    axisLine={false}
                    tickLine={false}
                    tick={{ ...theme.axisTick, fontSize: isSingleMonth ? 13 : 11 }}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={theme.axisTick}
                    width={40}
                  />
                  <Tooltip
                    cursor={{ fill: theme.cursorFill }}
                    content={
                      <ChartTooltip
                        formatValue={(v) => String(v)}
                        formatName={(name) => String(name)}
                      />
                    }
                    labelFormatter={(label) => monthLabel(String(label))}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 4 }} iconType="square" />
                  <Bar
                    dataKey="reported"
                    name={t("dashboard.reported")}
                    fill={`url(#${CHART_GRADIENT_IDS.reported})`}
                    radius={[CHART_LAYOUT.barRadius, CHART_LAYOUT.barRadius, 0, 0]}
                    filter={theme.shadowFilter}
                    maxBarSize={isSingleMonth ? 72 : 28}
                    onClick={(item) => {
                      const row = (item as { payload?: MonthOverviewRow }).payload;
                      if (row) setPicked(row);
                    }}
                  />
                  <Bar
                    dataKey="resolved"
                    name={t("dashboard.resolved")}
                    fill={`url(#${CHART_GRADIENT_IDS.resolved})`}
                    radius={[CHART_LAYOUT.barRadius, CHART_LAYOUT.barRadius, 0, 0]}
                    filter={theme.shadowFilter}
                    maxBarSize={isSingleMonth ? 72 : 28}
                    onClick={(item) => {
                      const row = (item as { payload?: MonthOverviewRow }).payload;
                      if (row) setPicked(row);
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-text-muted">{t("dashboard.incidentsOverviewEmpty")}</p>
          )}
        </>
      )}
    </DashboardWidget>
  );
}
