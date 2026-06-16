import { Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSystemStatus } from "../../hooks/useSystemStatus";

export function DashboardBrandMark() {
  const { t } = useTranslation();
  const statusQuery = useSystemStatus();
  const operational = statusQuery.data === "operational";
  const statusLabel = operational ? t("dashboard.systemOperational") : t("dashboard.systemMaintenance");

  return (
    <div className="dashboard-brand-mark" aria-label={t("dashboard.brandAria")}>
      <div className="dashboard-brand-mark__row">
        <span
          className={`dashboard-brand-mark__status ${
            operational ? "dashboard-brand-mark__status--ok" : "dashboard-brand-mark__status--maintenance"
          }`}
          role="status"
          aria-label={statusLabel}
          title={statusLabel}
        />
        <span className="dashboard-brand-mark__logo" aria-hidden>
          <span className="dashboard-brand-mark__icon">
            <Shield strokeWidth={2.25} aria-hidden />
          </span>
          <span className="dashboard-brand-mark__name">SISMS</span>
        </span>
        <span className="dashboard-brand-mark__sep" aria-hidden />
        <span className="dashboard-brand-mark__tagline">{t("dashboard.brandTagline")}</span>
      </div>
    </div>
  );
}
