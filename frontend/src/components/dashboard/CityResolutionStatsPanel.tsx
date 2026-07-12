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
import { Timer, TrendingDown, TrendingUp } from "lucide-react";
import { useSlaCityStats, type PriorityExpectedResolution, type SlaCityStats } from "../../api/hooks/useSlaPolicy";
import { StatCard } from "../ui/StatCard";
import { ChartTooltip } from "../analytics/ChartTooltip";
import { CHART_LAYOUT, CHART_SERIES, useChartTheme } from "../analytics/chartTheme";
import { formatDurationDays } from "../../utils/formatDuration";
import { formatApiError } from "../../utils/formatApiError";
import {
  alertSuccess,
  alertWarning,
  cardPadding,
  mutedText,
  sectionTitle,
  textError,
} from "../../theme/classes";

function priorityLabel(priority: string, t: (k: string) => string) {
  if (priority === "HIGH") return t("incidents.priorityHigh");
  if (priority === "MEDIUM") return t("incidents.priorityMedium");
  return t("incidents.priorityLow");
}

function PriorityWindowCard({ row }: { row: PriorityExpectedResolution }) {
  const { t } = useTranslation();
  const perfClass =
    row.performance === "worse" ? alertWarning : row.performance === "better" ? alertSuccess : null;

  return (
    <div className="rounded-xl border border-border/60 bg-bg-secondary/40 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
        {priorityLabel(row.priority, t)}
      </p>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-text-muted">{t("dashboard.officialSla")}</dt>
          <dd className="font-semibold tabular-nums text-text-main">{formatDurationDays(row.slaDays, t)}</dd>
        </div>
        <div>
          <dt className="text-text-muted">{t("dashboard.expectedResolution")}</dt>
          <dd className="font-semibold tabular-nums text-text-main">
            {row.expectedDays == null ? t("common.notAvailable") : formatDurationDays(row.expectedDays, t)}
          </dd>
        </div>
      </dl>
      <p className={`mt-2 text-xs ${mutedText}`}>
        {row.sampleCount > 0
          ? t("dashboard.slidingWindowHint", { count: row.sampleCount, window: row.windowSize })
          : t("dashboard.avgResolutionNoSample")}
      </p>
      {row.performance && row.expectedDays != null && perfClass ? (
        <p className={`mt-3 flex items-start gap-2 text-sm ${perfClass}`}>
          {row.performance === "worse" ? (
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <TrendingDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>
            {row.performance === "worse"
              ? t("dashboard.performanceWorse")
              : t("dashboard.performanceBetter")}
          </span>
        </p>
      ) : null}
    </div>
  );
}

function SlidingTrendChart({ stats }: { stats: SlaCityStats }) {
  const { t, i18n } = useTranslation();
  const theme = useChartTheme();
  const data = stats.slidingWindowTrend ?? [];
  if (data.length < 2) {
    return <p className={`text-sm ${mutedText}`}>{t("dashboard.slidingTrendEmpty")}</p>;
  }

  const formatAt = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString(i18n.language, { month: "short", day: "numeric" });
  };

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray={CHART_LAYOUT.gridDash} stroke={theme.grid} vertical={false} />
          <XAxis
            dataKey="at"
            tickFormatter={formatAt}
            tick={{ ...theme.axisTick, fontSize: 10 }}
            interval="preserveStartEnd"
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ ...theme.axisTick, fontSize: 10 }}
            width={36}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => String(v)}
          />
          <Tooltip
            content={
              <ChartTooltip
                formatName={() => t("dashboard.expectedResolution")}
                formatValue={(v) => t("dashboard.daysShort", { value: Number(v).toFixed(1), count: Number(v) })}
              />
            }
            labelFormatter={(label) => formatAt(String(label))}
          />
          <Line
            type="monotone"
            dataKey="expectedDays"
            name={t("dashboard.expectedResolution")}
            stroke={CHART_SERIES.slaLine}
            strokeWidth={CHART_LAYOUT.lineWidth}
            dot={{ r: 3, fill: CHART_SERIES.slaLine, stroke: "#fff", strokeWidth: 2 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CityResolutionStatsPanel({ cityId }: { cityId: number | null }) {
  const { t } = useTranslation();
  const stats = useSlaCityStats(cityId);

  if (cityId == null) return null;

  return (
    <section className={`${cardPadding} space-y-4`} aria-label={t("dashboard.cityStatsTitle")}>
      <div>
        <h2 className={sectionTitle}>{t("dashboard.cityStatsTitle")}</h2>
        <p className={mutedText}>{t("dashboard.cityStatsLead")}</p>
      </div>

      {stats.isLoading ? <p className={mutedText}>{t("dashboard.cityStatsLoading")}</p> : null}
      {stats.isError ? (
        <p className={textError}>{t("dashboard.cityStatsError", { message: formatApiError(stats.error, t) })}</p>
      ) : null}

      {stats.data ? (
        <>
          <StatCard
            label={t("dashboard.avgResolution")}
            value={formatDurationDays(stats.data.averageResolutionDays, t)}
            icon={Timer}
            hint={
              stats.data.resolutionCount > 0
                ? t("dashboard.avgResolutionHint", { count: stats.data.resolutionCount })
                : t("dashboard.avgResolutionNoSample")
            }
          />

          <div>
            <h3 className="text-sm font-semibold text-text-main">{t("dashboard.slidingWindowTitle")}</h3>
            <p className={`mt-1 text-xs ${mutedText}`}>{t("dashboard.slidingWindowLead")}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {(stats.data.slidingWindowByPriority ?? []).map((row) => (
                <PriorityWindowCard key={row.priority} row={row} />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border/40 bg-bg-secondary/35 p-3">
            <p className="mb-2 px-1 text-xs font-semibold text-text-muted">{t("dashboard.slidingTrendTitle")}</p>
            <SlidingTrendChart stats={stats.data} />
            <p className={`mt-2 text-center text-xs ${mutedText}`}>{t("dashboard.slidingTrendCaption")}</p>
          </div>

          <p className={mutedText}>{t("dashboard.cityStatsLiveHint")}</p>
        </>
      ) : null}
    </section>
  );
}
