import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PortalAuthIllustration } from "../illustrations/PortalIllustration";

type AuthScreenShellProps = {
  children: ReactNode;
  ariaBusy?: boolean;
  title: string;
  hint?: string;
  variant?: "login" | "register";
};

export function AuthScreenShell({
  children,
  ariaBusy,
  title,
  hint,
  variant = "login",
}: AuthScreenShellProps) {
  const { t } = useTranslation();
  const isRegister = variant === "register";

  const badge = isRegister ? t("auth.registerAsideBadge") : t("auth.loginAsideBadge");
  const asideTitle = isRegister ? t("auth.registerAsideTitle") : t("auth.loginAsideTitle");
  const asideLead = isRegister ? t("auth.registerAsideLead") : t("auth.loginAsideLead");
  const features = isRegister
    ? [t("auth.registerFeature1"), t("auth.registerFeature2"), t("auth.registerFeature3")]
    : [t("auth.loginFeature1"), t("auth.loginFeature2"), t("auth.loginFeature3")];

  return (
    <div className="portal-auth-page">
      <div className="portal-auth-layout">
        <aside className="portal-auth-aside" aria-label={asideTitle}>
          <div>
            <span className="portal-auth-aside__badge">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden strokeWidth={2} />
              {badge}
            </span>
            <h2 className="portal-auth-aside__title">{asideTitle}</h2>
            <p className="portal-auth-aside__lead">{asideLead}</p>
            <ul className="portal-auth-aside__features">
              {features.map((item) => (
                <li key={item} className="portal-auth-aside__feature">
                  <span className="portal-auth-aside__feature-icon" aria-hidden>
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <PortalAuthIllustration className="portal-auth-aside__illus" />
        </aside>

        <section
          className="portal-auth-panel"
          role="region"
          aria-busy={ariaBusy}
          aria-label={title}
        >
          <header className="portal-auth-panel__header">
            <h1 className="portal-auth-panel__title">{title}</h1>
            {hint ? <p className="portal-auth-panel__hint">{hint}</p> : null}
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
