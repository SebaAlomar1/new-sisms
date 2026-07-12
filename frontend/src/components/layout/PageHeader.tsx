import type { ReactNode } from "react";
import { FadeIn } from "../motion/FadeIn";
import { TextReveal } from "../motion/TextReveal";
import { pageLead, pageTitle, sectionTitle } from "../../theme/classes";

export type PageHeaderProps = {
  title: string;
  lead?: string;
  actions?: ReactNode;
  /** Animate title with word reveal on first paint */
  revealTitle?: boolean;
  className?: string;
  titleClassName?: string;
};

export function PageHeader({
  title,
  lead,
  actions,
  revealTitle = true,
  className = "",
  titleClassName = "",
}: PageHeaderProps) {
  const titleCls = `${titleClassName || pageTitle}`.trim();
  return (
    <header className={`space-y-4 ${className}`.trim()}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          {revealTitle ? (
            <TextReveal text={title} as="h1" className={titleCls} mode="lines" />
          ) : (
            <h1 className={`${titleCls} break-words`}>{title}</h1>
          )}
          {lead ? (
            <FadeIn delay={0.08}>
              <p className={pageLead}>{lead}</p>
            </FadeIn>
          ) : null}
        </div>
        {actions ? (
          <FadeIn delay={0.12}>
            <div className="flex flex-wrap gap-2 sm:justify-end">{actions}</div>
          </FadeIn>
        ) : null}
      </div>
    </header>
  );
}

export function PageSection({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <FadeIn className={`space-y-4 ${className}`.trim()}>
      <h2 className={`flex items-center gap-3 ${sectionTitle}`}>
        {icon}
        {title}
      </h2>
      {children}
    </FadeIn>
  );
}
