import type { HTMLAttributes, ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { card, cardPadding } from "../../theme/classes";
import { hoverLift } from "../../theme/motion";

export type CardProps = Omit<HTMLMotionProps<"div">, "ref" | "children"> & {
  padded?: boolean;
  interactive?: boolean;
  glow?: boolean;
  tone?: "default" | "accent" | "warning" | "danger";
  children?: ReactNode;
};

export function Card({
  padded = true,
  interactive = false,
  glow = false,
  tone = "default",
  className = "",
  children,
  ...rest
}: CardProps) {
  const reduce = useReducedMotion();
  const base = padded ? cardPadding : card;
  const glowClass = glow ? "stat-card" : "";
  const toneClass =
    tone === "accent"
      ? "border-primary/25 bg-primary-soft/20"
      : tone === "warning"
        ? "border-warning/30 bg-warning/10"
        : tone === "danger"
          ? "border-error/30 bg-error/10"
          : "";
  const merged = `${base} ${glowClass} ${toneClass} ${className}`.trim();

  if (!interactive || reduce) {
    const htmlRest = rest as HTMLAttributes<HTMLDivElement>;
    return (
      <div className={merged} {...htmlRest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={merged}
      whileHover={hoverLift}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
