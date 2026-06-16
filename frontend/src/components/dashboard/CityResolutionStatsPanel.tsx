import { useTranslation } from "react-i18next";
import { Timer } from "lucide-react";
import { useSlaCityStats } from "../../api/hooks/useSlaPolicy";
import { StatCard } from "../ui/StatCard";
import { formatDurationDays } from "../../utils/formatDuration";
import { formatApiError } from "../../utils/formatApiError";
import { cardPadding, mutedText, sectionTitle, textError } from "../../theme/classes";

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
          <p className={mutedText}>{t("dashboard.cityStatsLiveHint")}</p>
        </>
      ) : null}
    </section>
  );
}
