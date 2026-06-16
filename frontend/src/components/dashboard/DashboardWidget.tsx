import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { dashboardWidget, dashboardWidgetTitle, dashboardWidgetHover } from "../../theme/classes";
import { fadeUp } from "../../theme/motion";

export type DashboardWidgetProps = {
  title?: string;
  description?: string;
  footnote?: string;
  titleIcon?: LucideIcon;
  titleExtra?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  noPadding?: boolean;
  interactive?: boolean;
};

export function DashboardWidget({
  title,
  description,
  footnote,
  titleIcon: TitleIcon,
  titleExtra,
  children,
  className = "",
  bodyClassName = "",
  noPadding = false,
  interactive = true,
}: DashboardWidgetProps) {
  const reduce = useReducedMotion();
  const padding = noPadding ? "" : "p-6 sm:p-7";
  const merged = `${dashboardWidget} ${dashboardWidgetHover} ${padding} ${className}`.trim();

  const header =
    title || titleExtra || description ? (
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title ? (
            <h3 className={`${dashboardWidgetTitle} inline-flex items-center gap-2.5`}>
              {TitleIcon ? <TitleIcon className="h-[1.125rem] w-[1.125rem] text-primary" aria-hidden /> : null}
              {title}
            </h3>
          ) : (
            <span />
          )}
          {titleExtra}
        </div>
        {description ? (
          <p className="text-sm leading-relaxed text-text-secondary">{description}</p>
        ) : null}
      </div>
    ) : null;

  const body = (
    <>
      {header}
      <div className={bodyClassName}>{children}</div>
      {footnote ? (
        <p className="mt-4 text-xs leading-relaxed text-text-muted">{footnote}</p>
      ) : null}
    </>
  );

  if (reduce || !interactive) {
    return <section className={merged}>{body}</section>;
  }

  return (
    <motion.section
      className={merged}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -3, scale: 1.008, transition: { duration: 0.22 } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      {body}
    </motion.section>
  );
}
