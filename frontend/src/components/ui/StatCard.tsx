import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { IconBox, type IconBoxTone } from "../dashboard/IconBox";
import { kpiCard, kpiCardHover, kpiHint, kpiLabel, kpiValue } from "../../theme/classes";
import { fadeUp } from "../../theme/motion";

export type StatCardTone = IconBoxTone;

export type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: StatCardTone;
  hint?: string;
  className?: string;
};

export function StatCard({
  label,
  value,
  icon,
  tone = "primary",
  hint,
  className = "",
}: StatCardProps) {
  const reduce = useReducedMotion();

  const inner = (
    <>
      <div className="relative z-[1] flex items-start justify-between gap-4">
        <p className={kpiLabel}>{label}</p>
        <IconBox icon={icon} tone={tone} size="md" />
      </div>
      <div className="relative z-[1]">
        <p className={kpiValue}>{value}</p>
        {hint ? <p className={kpiHint}>{hint}</p> : null}
      </div>
    </>
  );

  const merged = `${kpiCard} ${kpiCardHover} ${className}`.trim();

  if (reduce) {
    return <div className={merged}>{inner}</div>;
  }

  return (
    <motion.div
      className={merged}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -4, scale: 1.015, transition: { duration: 0.22 } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      {inner}
    </motion.div>
  );
}
