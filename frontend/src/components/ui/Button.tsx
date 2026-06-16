import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { btnDanger, btnGhost, btnPrimary, btnSecondary } from "../../theme/classes";
import { buttonHover, buttonTap } from "../../theme/motion";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  primary: btnPrimary,
  secondary: btnSecondary,
  ghost: btnGhost,
  danger: btnDanger,
};

export type ButtonProps = Omit<HTMLMotionProps<"button">, "ref"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 type-caption",
  md: "h-10 px-4.5",
  lg: "h-11 px-5",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...rest
}: ButtonProps) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      className={`${variantClass[variant]} ${sizeClass[size]} ${className}`.trim()}
      disabled={disabled}
      whileHover={!disabled && !reduce ? buttonHover : undefined}
      whileTap={!disabled && !reduce ? buttonTap : undefined}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      {...rest}
    />
  );
}
