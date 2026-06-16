import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { FadeIn } from "../motion/FadeIn";
import { bodyText, cardTitle, sectionTitle } from "../../theme/classes";

export type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <FadeIn>
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-bg-secondary/30 px-6 py-14 text-center ${className}`.trim()}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-text-muted shadow-card ring-1 ring-border/80">
          <Icon className="h-7 w-7" aria-hidden />
        </span>
        <h3 className={`mt-5 ${cardTitle}`}>{title}</h3>
        {description ? <p className={`mt-2 max-w-md ${bodyText}`}>{description}</p> : null}
        {action ? <div className="mt-6">{action}</div> : null}
      </div>
    </FadeIn>
  );
}

/** Compact empty row for tables */
export function TableEmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <p className={sectionTitle}>{title}</p>
      {description ? <p className={`mt-2 ${bodyText}`}>{description}</p> : null}
    </div>
  );
}
