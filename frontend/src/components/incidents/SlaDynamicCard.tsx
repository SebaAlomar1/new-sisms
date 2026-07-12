import { useTranslation } from "react-i18next";
import { formatDurationDays } from "../../utils/formatDuration";

export type SlaPerformance = "better" | "worse" | "on_track" | null;

export type SlaDynamicMetrics = {
  /** Admin / policy SLA target in days. */
  requiredDays: number;
  /** Sliding-window average of recent similar closures. */
  currentSlaDays: number | null;
  sampleCount: number;
  windowSize: number;
  performance: SlaPerformance;
};

function statusParts(
  perf: SlaPerformance,
  t: (key: string) => string
): { emoji: string; label: string; tone: string } | null {
  if (perf === "better") {
    return { emoji: "🟢", label: t("slaCard.statusGood"), tone: "text-emerald-700 dark:text-emerald-400" };
  }
  if (perf === "on_track") {
    return { emoji: "🟡", label: t("slaCard.statusNormal"), tone: "text-amber-700 dark:text-amber-400" };
  }
  if (perf === "worse") {
    return { emoji: "🔴", label: t("slaCard.statusLate"), tone: "text-rose-700 dark:text-rose-400" };
  }
  return null;
}

/**
 * Minimal SLA card: target, last-N average, and a traffic-light status.
 */
export function SlaDynamicCard({
  metrics,
  title,
}: {
  metrics: SlaDynamicMetrics;
  title?: string;
  /** @deprecated ignored — card is always compact */
  compact?: boolean;
  /** @deprecated ignored — extras removed for clarity */
  footer?: unknown;
}) {
  const { t } = useTranslation();
  const avg = metrics.currentSlaDays;
  const hasSample = metrics.sampleCount > 0 && avg != null;
  const status = statusParts(hasSample ? metrics.performance : null, t);
  const windowLabel = Math.min(metrics.sampleCount || metrics.windowSize, metrics.windowSize);

  return (
    <div className="rounded-2xl border border-border/60 bg-surface/80 p-5 shadow-sm">
      {title ? (
        <p className="mb-4 text-sm font-semibold text-text-main">{title}</p>
      ) : null}

      <dl className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-text-muted">{t("slaCard.currentSla")}</dt>
          <dd className="text-base font-semibold tabular-nums text-text-main">
            {formatDurationDays(metrics.requiredDays, t)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-sm text-text-muted">
            {t("slaCard.avgLastN", { count: hasSample ? metrics.sampleCount : windowLabel })}
          </dt>
          <dd className="text-base font-semibold tabular-nums text-text-main">
            {hasSample ? formatDurationDays(avg, t) : t("common.notAvailable")}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-border/40 pt-4">
          <dt className="text-sm text-text-muted">{t("slaCard.performance")}</dt>
          <dd className={`text-sm font-semibold ${status?.tone ?? "text-text-muted"}`}>
            {status ? (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden>{status.emoji}</span>
                {status.label}
              </span>
            ) : (
              t("common.notAvailable")
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
