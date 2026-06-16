import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft } from "lucide-react";

/** Prominent back navigation to /register (citizen vs staff choice). */
export function RegisterBackToHubButton() {
  const { t, i18n } = useTranslation();
  const rtl = i18n.dir() === "rtl";

  return (
    <Link to="/register" className="portal-auth-back-hub">
      <ArrowLeft
        className={`portal-auth-back-hub__icon${rtl ? " portal-auth-back-hub__icon--rtl" : ""}`}
        strokeWidth={2.25}
        aria-hidden
      />
      <span>{t("auth.backToRegisterHub")}</span>
    </Link>
  );
}
