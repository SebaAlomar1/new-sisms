import { useTranslation } from "react-i18next";
import { Clock } from "lucide-react";
import { bodyText, cardPadding, sectionIconWarning, sectionTitle } from "../../theme/classes";
import { SlaDynamicCard } from "./SlaDynamicCard";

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

  if (!expectedResolution && !sla) {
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

  if (!expectedResolution) {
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

  return (
    <section className={`${cardPadding} space-y-3`}>
      <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
        <Clock className={sectionIconWarning} aria-hidden />
        {t("incidentDetail.slaTitle")}
      </h2>
      <SlaDynamicCard
        metrics={{
          requiredDays: expectedResolution.slaDays,
          currentSlaDays: expectedResolution.expectedDays,
          sampleCount: expectedResolution.sampleCount,
          windowSize: expectedResolution.windowSize,
          performance: expectedResolution.performance,
        }}
      />
    </section>
  );
}
