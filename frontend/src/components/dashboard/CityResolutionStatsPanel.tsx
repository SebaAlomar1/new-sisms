import { useTranslation } from "react-i18next";
import { useSlaCityStats, type PriorityExpectedResolution } from "../../api/hooks/useSlaPolicy";
import { SlaDynamicCard } from "../incidents/SlaDynamicCard";
import { formatApiError } from "../../utils/formatApiError";
import { cardPadding, mutedText, sectionTitle, textError } from "../../theme/classes";

function priorityLabel(priority: string, t: (k: string) => string) {
  if (priority === "HIGH") return t("incidents.priorityHigh");
  if (priority === "MEDIUM") return t("incidents.priorityMedium");
  return t("incidents.priorityLow");
}

function PriorityWindowCard({ row }: { row: PriorityExpectedResolution }) {
  const { t } = useTranslation();
  return (
    <SlaDynamicCard
      title={priorityLabel(row.priority, t)}
      metrics={{
        requiredDays: row.slaDays,
        currentSlaDays: row.expectedDays,
        sampleCount: row.sampleCount,
        windowSize: row.windowSize,
        performance: row.performance,
      }}
    />
  );
}

export function CityResolutionStatsPanel({
  cityId,
  serviceDepartmentId = null,
}: {
  cityId: number | null;
  /** When set, SLA averages are scoped to this service department. */
  serviceDepartmentId?: number | null;
}) {
  const { t } = useTranslation();
  const stats = useSlaCityStats(cityId, serviceDepartmentId);

  if (cityId == null) return null;

  return (
    <section className={`${cardPadding} space-y-4`} aria-label={t("dashboard.cityStatsTitle")}>
      <h2 className={sectionTitle}>{t("dashboard.cityStatsTitle")}</h2>

      {stats.isLoading ? <p className={mutedText}>{t("dashboard.cityStatsLoading")}</p> : null}
      {stats.isError ? (
        <p className={textError}>{t("dashboard.cityStatsError", { message: formatApiError(stats.error, t) })}</p>
      ) : null}

      {stats.data ? (
        <div className="grid gap-4 md:grid-cols-3">
          {(stats.data.slidingWindowByPriority ?? []).map((row) => (
            <PriorityWindowCard key={row.priority} row={row} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
