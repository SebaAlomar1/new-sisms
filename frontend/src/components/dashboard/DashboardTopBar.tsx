import { useTranslation } from "react-i18next";
import { signOut } from "../../api/authSession";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { CityNameDisplay } from "../city/CityNameDisplay";
import { CitySwitcher } from "../city/CitySwitcher";
import { DashboardHeaderBackdrop } from "./DashboardHeaderBackdrop";
import { HeaderToolbar } from "../layout/HeaderToolbar";
import { cityDisplayModeForUser } from "../../utils/cityDisplayMode";

export function DashboardTopBar() {
  const { t, i18n } = useTranslation();
  const headerDir = i18n.language.startsWith("ar") ? "rtl" : "ltr";
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const displayName = user?.email?.split("@")[0] ?? t("dashboard.user");
  const cityMode = user ? cityDisplayModeForUser(user) : null;

  return (
    <header className="dashboard-top-header" dir={headerDir}>
      <DashboardHeaderBackdrop />
      <div className="dashboard-top-header__inner">
        <HeaderToolbar
          variant="dashboard"
          showNotifications
          userDisplayName={displayName}
          onLogout={() => void signOut(dispatch)}
          leading={
            cityMode ? (
              <div className="dashboard-header-leading">
                {cityMode === "admin-switcher" ? (
                  <CitySwitcher compact showAddCity inHeader className="dashboard-header-city" />
                ) : (
                  <CityNameDisplay compact variant="header" />
                )}
              </div>
            ) : undefined
          }
        />
      </div>
    </header>
  );
}
