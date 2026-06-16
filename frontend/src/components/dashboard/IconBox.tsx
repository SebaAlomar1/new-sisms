import type { LucideIcon } from "lucide-react";
import { iconBoxTones } from "../../theme/classes";

export type IconBoxTone = keyof typeof iconBoxTones;

export type IconBoxProps = {
  icon: LucideIcon;
  tone?: IconBoxTone;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClasses = {
  sm: "h-10 w-10 rounded-xl [&_svg]:h-[1.125rem] [&_svg]:w-[1.125rem]",
  md: "h-11 w-11 rounded-2xl [&_svg]:h-[1.375rem] [&_svg]:w-[1.375rem]",
  lg: "h-12 w-12 rounded-2xl [&_svg]:h-6 [&_svg]:w-6",
};

export function IconBox({ icon: Icon, tone = "primary", size = "md", className = "" }: IconBoxProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${sizeClasses[size]} ${iconBoxTones[tone]} ${className}`.trim()}
      aria-hidden
    >
      <Icon />
    </span>
  );
}
