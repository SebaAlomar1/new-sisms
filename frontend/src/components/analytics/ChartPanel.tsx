import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { chartPanel, mutedText } from "../../theme/classes";

export type ChartPanelProps = {
  title: string;
  description: string;
  hint?: string;
  icon?: LucideIcon;
  badge?: string;
  children: ReactNode;
  insight?: ReactNode;
  empty?: boolean;
  emptyMessage?: string;
};

export function ChartPanel({
  title,
  description,
  hint,
  icon: Icon,
  badge,
  children,
  insight,
  empty,
  emptyMessage,
}: ChartPanelProps) {
  return (
    <article
      className={`${chartPanel} p-5 shadow-[0_4px_24px_rgba(15,23,42,0.06)] sm:p-6 dark:shadow-[0_4px_24px_rgba(0,0,0,0.25)]`}
    >
      <header className="mb-4 border-b border-border/50 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2.5 text-base font-semibold text-text-main">
              {Icon ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              ) : null}
              <span>{title}</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{description}</p>
          </div>
          {badge ? (
            <span className="shrink-0 rounded-full border border-primary/15 bg-primary/8 px-3 py-1 text-xs font-semibold text-primary">
              {badge}
            </span>
          ) : null}
        </div>
      </header>

      {empty ? (
        <p className={`py-10 text-center text-sm ${mutedText}`}>{emptyMessage}</p>
      ) : (
        <div className="rounded-xl border border-border/40 bg-bg-secondary/35 p-2 sm:p-3">{children}</div>
      )}

      {insight && !empty ? insight : null}

      {hint && !empty ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-bg-secondary/80 px-3 py-2.5 text-xs leading-relaxed text-text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          <span>{hint}</span>
        </p>
      ) : null}
    </article>
  );
}
