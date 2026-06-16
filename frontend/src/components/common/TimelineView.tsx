import { MessageSquare, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { bodyText, card, mutedText } from "../../theme/classes";

export type TimelineItem =
  | { type: "COMMENT"; at: string; payload: { commentText: string; user: { fullName: string } } }
  | {
      type: "AUDIT";
      at: string;
      payload: { action: string; oldValue?: string | null; newValue?: string | null; actor: { fullName: string } };
    }
  | {
      type: "AI";
      at: string;
      payload: {
        categoryName: string;
        confidenceScore: number | null;
        suggestedPriority?: string | null;
      };
    };

export function TimelineView({ items }: { items: TimelineItem[] }) {
  const { t } = useTranslation();

  if (items.length === 0) {
    return <p className={mutedText}>{t("incidentDetail.timelineEmpty")}</p>;
  }

  return (
    <ol className="relative border-s border-border ps-6" aria-label={t("incidentDetail.activity")}>
      {items.map((item, i) => (
        <li key={`${item.type}-${item.at}-${i}`} className="mb-6 ms-1">
          <div
            className={`absolute -start-3 mt-1 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-surface ${
              item.type === "AI"
                ? "bg-accent/20 text-accent"
                : item.type === "AUDIT"
                  ? "bg-primary/15 text-primary"
                  : "bg-success/20 text-success"
            }`}
            aria-hidden
          >
            {item.type === "AI" ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : item.type === "AUDIT" ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <MessageSquare className="h-3.5 w-3.5" />
            )}
          </div>
          <p className={`text-xs ${mutedText}`}>{new Date(item.at).toLocaleString()}</p>
          {item.type === "COMMENT" ? (
            <div className={`mt-1 ${card} bg-bg-secondary/80 p-3`}>
              <p className="text-xs font-semibold text-text-secondary">{item.payload.user.fullName}</p>
              <p className={`mt-1 ${bodyText} text-text-main`}>{item.payload.commentText}</p>
            </div>
          ) : null}
          {item.type === "AUDIT" ? (
            <div className={`mt-1 ${card} bg-bg-secondary/40 p-3`}>
              <p className="text-xs font-semibold text-text-secondary">{item.payload.actor.fullName}</p>
              <p className={`mt-1 ${bodyText} text-text-main`}>
                {item.payload.action}
                {item.payload.oldValue != null || item.payload.newValue != null ? (
                  <span className="text-text-muted">
                    {" "}
                    ({item.payload.oldValue ?? "—"} → {item.payload.newValue ?? "—"})
                  </span>
                ) : null}
              </p>
            </div>
          ) : null}
          {item.type === "AI" ? (
            <div className={`mt-1 ${card} border-accent/30 bg-accent/5 p-3`}>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {t("incidentDetail.aiClassification")}
              </p>
              <p className={`mt-1 ${bodyText} text-text-main`}>
                {t("incidentDetail.aiCategory", {
                  name: t(`categories.${item.payload.categoryName}`, {
                    defaultValue: item.payload.categoryName,
                  }),
                })}
                {item.payload.confidenceScore != null
                  ? ` · ${t("incidentDetail.aiConfidence", { score: Math.round(item.payload.confidenceScore * 100) })}`
                  : null}
                {item.payload.suggestedPriority
                  ? ` · ${t("incidentDetail.aiPriority", { priority: item.payload.suggestedPriority })}`
                  : null}
              </p>
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
