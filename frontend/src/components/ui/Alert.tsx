import type { HTMLAttributes } from "react";
import { alertError, alertSuccess, alertWarning } from "../../theme/classes";

type AlertVariant = "success" | "warning" | "error";

const variantClass: Record<AlertVariant, string> = {
  success: alertSuccess,
  warning: alertWarning,
  error: alertError,
};

export type AlertProps = HTMLAttributes<HTMLDivElement> & {
  variant?: AlertVariant;
};

export function Alert({ variant = "error", className = "", children, ...rest }: AlertProps) {
  return (
    <div className={`${variantClass[variant]} ${className}`.trim()} role="alert" {...rest}>
      {children}
    </div>
  );
}
