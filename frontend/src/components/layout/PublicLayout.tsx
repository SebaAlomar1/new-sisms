import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MainNav } from "./MainNav";
import { PublicFooter } from "./PublicFooter";
import { skipLink } from "../../theme/classes";

export function PublicLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const isAuthScreen =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname.startsWith("/register/") ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password" ||
    location.pathname === "/verify-email";

  return (
    <div className="public-layout-shell relative flex min-h-screen flex-col bg-bg-main font-sans text-text-main">
      <a href="#main-content" className={skipLink}>
        {t("common.skipToMain")}
      </a>
      <div className="relative z-10 flex min-h-screen flex-col">
        <MainNav onPublicBackdrop />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>
        {!isAuthScreen ? <PublicFooter /> : null}
      </div>
    </div>
  );
}
