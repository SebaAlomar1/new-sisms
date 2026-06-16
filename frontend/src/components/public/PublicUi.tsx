import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

export function PublicButtonLink({
  to,
  children,
  className = "",
  variant = "primary",
  icon: Icon,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "outline";
  icon?: LucideIcon;
}) {
  return (
    <Link to={to} className={`public-btn public-btn-${variant} ${className}`.trim()}>
      {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden /> : null}
      {children}
    </Link>
  );
}

export function PublicCard({
  children,
  className = "",
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div className={`public-card ${interactive ? "public-card-interactive" : ""} ${className}`.trim()}>
      {children}
    </div>
  );
}

export const PublicIconField = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & {
    icon: LucideIcon;
    fieldClassName?: string;
    label?: string;
  }
>(function PublicIconField({ icon: Icon, className = "", fieldClassName = "", label, id, ...props }, ref) {
  const field = (
    <div className={`portal-field-wrap ${className}`.trim()}>
      <Icon className="portal-field-icon" strokeWidth={1.75} aria-hidden />
      <input ref={ref} id={id} className={`portal-field ${fieldClassName}`.trim()} {...props} />
    </div>
  );

  if (!label) return field;

  return (
    <div className="portal-auth-field">
      <label htmlFor={id}>{label}</label>
      {field}
    </div>
  );
});

export const PublicPasswordField = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
    icon: LucideIcon;
    fieldClassName?: string;
    label?: string;
  }
>(function PublicPasswordField({ icon: Icon, className = "", fieldClassName = "", label, id, ...props }, ref) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  const field = (
    <div className={`portal-field-wrap portal-field-wrap--password ${className}`.trim()}>
      <Icon className="portal-field-icon" strokeWidth={1.75} aria-hidden />
      <input
        ref={ref}
        id={id}
        type={visible ? "text" : "password"}
        className={`portal-field ${fieldClassName}`.trim()}
        {...props}
      />
      <button
        type="button"
        className="portal-field-toggle"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? t("auth.hidePassword") : t("auth.showPassword")}
        tabIndex={0}
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
      </button>
    </div>
  );

  if (!label) return field;

  return (
    <div className="portal-auth-field">
      <label htmlFor={id}>{label}</label>
      {field}
    </div>
  );
});

export function PublicSectionTitle({
  children,
  icon: Icon,
  className = "",
}: {
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <h2 className={`public-section-title ${className}`.trim()}>
      {Icon ? <Icon className="public-section-title-icon" aria-hidden strokeWidth={1.75} /> : null}
      {children}
    </h2>
  );
}
