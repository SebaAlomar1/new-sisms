import { useTranslation } from "react-i18next";
import { Clock, TrendingDown, TrendingUp, Minus } from "lucide-react";
import {
  alertSuccess,
  alertWarning,
  bodyText,
  cardPadding,
  mutedText,
  sectionIconWarning,
  sectionTitle,
} from "../../theme/classes";
import { formatDurationDays } from "../../utils/formatDuration";

export type IncidentSla = {
  dueDate: string;
};

export type ExpectedResolution = {
  slaDays: number;
  expectedDays: number | null;
  sampleCount: number;
  windowSize: number;
  similarity: "department" | "category" | "priority";
  performance: "better" | "worse" | "on_track" | null;
};

export function IncidentSlaPanel({
  sla,
  expectedResolution,
}: {
  sla: IncidentSla | null | undefined;
  expectedResolution?: ExpectedResolution | null;
}) {
  const { t } = useTranslation();

  if (!sla && !expectedResolution) {
    return (
      <section className={cardPadding}>
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <Clock className={sectionIconWarning} aria-hidden />
          {t("incidentDetail.slaTitle")}
        </h2>
        <p className={`mt-2 ${bodyText}`}>{t("incidentDetail.slaNone")}</p>
      </section>
    );
  }

  const due = sla ? new Date(sla.dueDate) : null;
  const now = Date.now();
  const remainingMs = due ? due.getTime() - now : 0;
  const overdue = due ? due.getTime() < now : false;
  const approaching = due ? !overdue && due.getTime() - now < 2 * 60 * 60 * 1000 : false;
  const absDays = Math.max(1, Math.round(Math.abs(remainingMs) / (1000 * 60 * 60 * 24)));

  const perf = expectedResolution?.performance ?? null;

  return (
    <section className={cardPadding}>
      <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
        <Clock className={sectionIconWarning} aria-hidden />
        {t("incidentDetail.slaTitle")}
      </h2>

      <dl className={`mt-3 grid gap-3 text-sm sm:grid-cols-2 ${bodyText}`}>
        {due ? (
          <>
            <div>
              <dt className="font-medium text-text-muted">{t("incidentDetail.slaDue")}</dt>
              <dd className={overdue ? "text-warning" : "text-text-main"}>
                {due.toLocaleString()}
                {overdue ? ` · ${t("incidentDetail.slaOverdue")}` : null}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-text-muted">{t("incidentDetail.slaRemaining")}</dt>
              <dd className={overdue ? "text-error" : "text-text-main"}>
                {overdue
                  ? t("incidentDetail.slaOverdueBy", { days: absDays })
                  : t("incidentDetail.slaDueIn", { days: absDays })}
              </dd>
            </div>
          </>
        ) : null}

        {expectedResolution ? (
          <>
            <div>
              <dt className="font-medium text-text-muted">{t("incidentDetail.officialSlaTarget")}</dt>
              <dd className="text-text-main">{formatDurationDays(expectedResolution.slaDays, t)}</dd>
              <p className={`mt-1 text-xs ${mutedText}`}>{t("incidentDetail.officialSlaHint")}</p>
            </div>
            <div>
              <dt className="font-medium text-text-muted">{t("incidentDetail.expectedResolution")}</dt>
              <dd className="text-text-main">
                {expectedResolution.expectedDays == null
                  ? t("incidentDetail.expectedResolutionEmpty")
                  : formatDurationDays(expectedResolution.expectedDays, t)}
              </dd>
              {expectedResolution.sampleCount > 0 ? (
                <p className={`mt-1 text-xs ${mutedText}`}>
                  {t("incidentDetail.expectedResolutionHint", {
                    count: expectedResolution.sampleCount,
                    window: expectedResolution.windowSize,
                  })}
                </p>
              ) : (
                <p className={`mt-1 text-xs ${mutedText}`}>{t("incidentDetail.expectedResolutionEmptyHint")}</p>
              )}
            </div>
          </>
        ) : null}
      </dl>

      {approaching ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaApproachingHint")}</p>
      ) : null}
      {overdue ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaBreachedHint")}</p>
      ) : null}

      {perf && expectedResolution?.expectedDays != null ? (
        <p
          className={`mt-3 flex items-start gap-2 ${
            perf === "worse"
              ? alertWarning
              : perf === "better"
                ? alertSuccess
                : "rounded-xl border border-border/60 bg-bg-secondary/50 px-4 py-3 text-sm text-text-secondary"
          }`}
          role="status"
        >
          {perf === "worse" ? (
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : perf === "better" ? (
            <TrendingDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>
            {perf === "worse"
              ? t("incidentDetail.performanceWorse")
              : perf === "better"
                ? t("incidentDetail.performanceBetter")
                : t("incidentDetail.performanceOnTrack")}
          </span>
        </p>
      ) : null}
    </section>
  );
}
