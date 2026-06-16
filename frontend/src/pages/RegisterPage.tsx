import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight, UserRound, Users } from "lucide-react";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const rtl = i18n.dir() === "rtl";

  return (
    <AuthScreenShell
      title={t("auth.registerChoiceTitle")}
      hint={t("auth.registerChoiceHint")}
      variant="register"
    >
      <div className="portal-auth-choice-stack" role="list" aria-label={t("auth.registerChoiceTitle")}>
        <Link
          to="/register/citizen"
          className="portal-auth-choice portal-auth-choice--citizen"
          role="listitem"
        >
          <span className="portal-auth-choice__icon portal-auth-choice__icon--citizen" aria-hidden>
            <UserRound strokeWidth={1.85} />
          </span>
          <span className="portal-auth-choice__body">
            <span className="portal-auth-choice__title">{t("auth.registerCitizenTitle")}</span>
            <span className="portal-auth-choice__desc">{t("auth.registerCitizenDesc")}</span>
          </span>
          <ChevronRight
            className={`portal-auth-choice__chevron${rtl ? " portal-auth-choice__chevron--rtl" : ""}`}
            strokeWidth={2.25}
            aria-hidden
          />
        </Link>

        <Link
          to="/register/staff"
          className="portal-auth-choice portal-auth-choice--staff"
          role="listitem"
        >
          <span className="portal-auth-choice__icon portal-auth-choice__icon--staff" aria-hidden>
            <Users strokeWidth={1.85} />
          </span>
          <span className="portal-auth-choice__body">
            <span className="portal-auth-choice__title">{t("auth.registerStaffTitle")}</span>
            <span className="portal-auth-choice__desc">{t("auth.registerStaffDesc")}</span>
          </span>
          <ChevronRight
            className={`portal-auth-choice__chevron${rtl ? " portal-auth-choice__chevron--rtl" : ""}`}
            strokeWidth={2.25}
            aria-hidden
          />
        </Link>
      </div>

      <p className="portal-auth-footer">
        {t("auth.haveAccount")}{" "}
        <Link className="portal-auth-link" to="/login">
          {t("auth.signInLink")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
