import type { FormHTMLAttributes, ReactNode } from "react";

type KbSearchCardProps = FormHTMLAttributes<HTMLFormElement> & {
  children: ReactNode;
  variant?: "visitor" | "internal";
};

export function KbSearchCard({ children, variant = "visitor", className = "", ...props }: KbSearchCardProps) {
  return (
    <form
      className={`kb-search-card kb-search-card--premium${variant === "internal" ? " kb-search-card--internal" : ""} ${className}`.trim()}
      {...props}
    >
      <div className="kb-search-card__fx" aria-hidden>
        <span className="kb-search-card__wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="kb-search-card__wave-svg">
            <path
              className="kb-search-card__wave-path"
              d="M0,42 C240,68 480,22 720,42 C960,62 1200,28 1440,42 L1440,80 L0,80 Z"
            />
          </svg>
        </span>
        <span className="kb-search-card__edge-glow" />
      </div>
      <div className={`kb-search-card__body${variant === "internal" ? " kb-search-card__body--internal" : ""}`}>
        {children}
      </div>
    </form>
  );
}
