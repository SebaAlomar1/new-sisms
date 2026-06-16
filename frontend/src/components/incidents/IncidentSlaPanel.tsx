import { useTranslation } from "react-i18next";
import { Clock } from "lucide-react";
import { alertWarning, bodyText, cardPadding, sectionIconWarning, sectionTitle } from "../../theme/classes";

export type IncidentSla = {
  dueDate: string;
};

export function IncidentSlaPanel({ sla }: { sla: IncidentSla | null | undefined }) {
  const { t } = useTranslation();

  if (!sla) {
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

  const due = new Date(sla.dueDate);
  const now = Date.now();
  const remainingMs = due.getTime() - now;
  const overdue = due.getTime() < now;
  const approaching = !overdue && due.getTime() - now < 2 * 60 * 60 * 1000;
  const absDays = Math.max(1, Math.round(Math.abs(remainingMs) / (1000 * 60 * 60 * 24)));

  return (
    <section className={cardPadding}>
      <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
        <Clock className={sectionIconWarning} aria-hidden />
        {t("incidentDetail.slaTitle")}
      </h2>
      <dl className={`mt-3 grid gap-2 text-sm sm:grid-cols-2 ${bodyText}`}>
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
      </dl>
      {approaching ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaApproachingHint")}</p>
      ) : null}
      {overdue ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaBreachedHint")}</p>
      ) : null}
    </section>
  );
}
