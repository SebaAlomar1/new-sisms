import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { ActivityHighlight } from "../../utils/incidentActivity";
import { cardPadding, mutedText } from "../../theme/classes";

export function IncidentActivitySection({ items }: { items: ActivityHighlight[] }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <section className={`${cardPadding} border border-border/50`}>
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 text-start"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="text-sm font-semibold text-text-main">
          {open ? t("incidentDetail.hideActivity") : t("incidentDetail.showActivity")}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
        )}
      </button>

      {open ? (
        <div className="mt-4">
          {items.length === 0 ? (
            <p className={mutedText}>{t("incidentDetail.timelineEmpty")}</p>
          ) : (
            <ol className="space-y-3" aria-label={t("incidentDetail.activity")}>
              {items.map((item, i) => (
                <li key={`${item.at}-${i}`} className="flex gap-3">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary/70"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-text-main">{item.label}</p>
                    <p className={`mt-0.5 text-xs ${mutedText}`}>
                      {new Date(item.at).toLocaleString(i18n.language)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : null}
    </section>
  );
}
