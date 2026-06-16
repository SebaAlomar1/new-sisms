import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Home,
  LayoutDashboard,
  LogIn,
  Menu,
  PlusCircle,
  UserPlus,
  X,
} from "lucide-react";
import { useAppSelector } from "../../hooks/useAppSelector";
import { homePathForUser } from "../../utils/authPaths";
import type { AuthUser } from "../../types/auth";
import { HeaderToolbar } from "./HeaderToolbar";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { btnPrimary } from "../../theme/classes";

function headerCtaForUser(user: AuthUser | null | undefined): { to: string; labelKey: string; icon: typeof LayoutDashboard } | null {
  if (!user?.role) return null;
  if (user.role === "EMPLOYEE") {
    return { to: "/user/report", labelKey: "nav.reportIncident", icon: PlusCircle };
  }
  return { to: homePathForUser(user), labelKey: "nav.dashboard", icon: LayoutDashboard };
}

export function MainNav({
  onPublicBackdrop = false,
  authScreen = false,
}: {
  onPublicBackdrop?: boolean;
  authScreen?: boolean;
}) {
  void (onPublicBackdrop || authScreen);
  const { t, i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = Boolean(user);

  const dashboardHref = user ? homePathForUser(user) : null;
  const headerCta = headerCtaForUser(user);
  const CtaIcon = headerCta?.icon;

  const isArabic = i18n.language.startsWith("ar");
  const headerDir = isArabic ? "rtl" : "ltr";
  const brandInitial = isArabic ? "ب" : "B";

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `site-header__link ${isActive ? "site-header__link--active" : ""}`;

  const navBtnClass = ({ isActive }: { isActive: boolean }) =>
    `site-header__nav-btn ${isActive ? "site-header__nav-btn--active" : ""}`;

  const drawerLinkClass = ({ isActive }: { isActive: boolean }) =>
    `site-header__drawer-link ${isActive ? "site-header__drawer-link--active" : ""}`;

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const mobileCta =
    headerCta && CtaIcon ? (
      <Link to={headerCta.to} className="site-header__cta site-header__cta--mobile">
        <CtaIcon aria-hidden />
        <span className="site-header__cta-label">{t(headerCta.labelKey)}</span>
      </Link>
    ) : (
      <Link to="/login" className="site-header__cta site-header__cta--mobile">
        <LogIn aria-hidden />
        <span className="site-header__cta-label">{t("nav.signIn")}</span>
      </Link>
    );

  return (
    <>
      <header className="site-header" dir={headerDir} data-scrolled={scrolled ? "true" : "false"}>
        <div className="site-header__inner">
          <div className="site-header__zone site-header__zone--tools">
            <HeaderToolbar
              variant="public"
              showNotifications={false}
              accountHref={dashboardHref}
              leading={mobileCta}
              menuButton={
                <button
                  type="button"
                  className="site-header__icon-btn site-header__icon-btn--round site-header__menu-btn"
                  aria-expanded={mobileOpen}
                  aria-controls="site-header-drawer"
                  aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
                  onClick={() => setMobileOpen((o) => !o)}
                >
                  {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
                </button>
              }
            />
          </div>

          <nav className="site-header__nav" dir={headerDir} aria-label={t("nav.main")}>
            <NavLink to="/" end className={navLinkClass}>
              <Home className="site-header__link-icon" aria-hidden />
              {t("nav.home")}
            </NavLink>
            <NavLink
              to="/kb"
              className={({ isActive }) =>
                `site-header__link ${isActive ? "site-header__link--active" : ""}`
              }
            >
              <BookOpen className="site-header__link-icon" aria-hidden />
              {t("nav.knowledge")}
            </NavLink>

            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className={navBtnClass}>
                  <LogIn className="site-header__link-icon" aria-hidden />
                  {t("nav.signIn")}
                </NavLink>
                <NavLink to="/register" className={navLinkClass}>
                  <UserPlus className="site-header__link-icon" aria-hidden />
                  {t("nav.register")}
                </NavLink>
              </>
            ) : headerCta && CtaIcon ? (
              <Link to={headerCta.to} className="site-header__nav-btn site-header__nav-btn--static">
                <CtaIcon className="site-header__link-icon" aria-hidden />
                {t(headerCta.labelKey)}
              </Link>
            ) : null}
          </nav>

          <div className="site-header__zone site-header__zone--brand">
            <Link to="/" className="site-header__brand" aria-label={t("public.brand")}>
              <span className="site-header__brand-mark" aria-hidden>
                <span className="site-header__brand-letter">{brandInitial}</span>
              </span>
              <span className="site-header__brand-text" dir="auto">
                <span className="site-header__brand-name">{t("public.brand")}</span>
              </span>
            </Link>
          </div>
        </div>
      </header>
      <div className="site-header__spacer" aria-hidden />

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="site-header__drawer-backdrop lg:hidden"
              aria-label={t("nav.closeMenu")}
              onClick={() => setMobileOpen(false)}
            />
            <motion.nav
              id="site-header-drawer"
              key="drawer"
              initial={{ x: isArabic ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isArabic ? "-100%" : "100%" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="site-header__drawer lg:hidden"
              dir={headerDir}
              aria-label={t("nav.main")}
            >
              <div className="site-header__drawer-head">
                <span className="site-header__drawer-title">{t("nav.main")}</span>
                <button
                  type="button"
                  className="site-header__icon-btn site-header__icon-btn--round"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t("nav.closeMenu")}
                >
                  <X aria-hidden />
                </button>
              </div>
              <div className="site-header__drawer-body">
                <NavLink to="/" end onClick={() => setMobileOpen(false)} className={drawerLinkClass}>
                  <Home aria-hidden />
                  {t("nav.home")}
                </NavLink>
                <NavLink to="/kb" onClick={() => setMobileOpen(false)} className={drawerLinkClass}>
                  <BookOpen aria-hidden />
                  {t("nav.knowledge")}
                </NavLink>
                {!isAuthenticated ? (
                  <>
                    <NavLink to="/login" onClick={() => setMobileOpen(false)} className={drawerLinkClass}>
                      <LogIn aria-hidden />
                      {t("nav.signIn")}
                    </NavLink>
                    <NavLink to="/register" onClick={() => setMobileOpen(false)} className={drawerLinkClass}>
                      <UserPlus aria-hidden />
                      {t("nav.register")}
                    </NavLink>
                  </>
                ) : (
                  <>
                    {headerCta && CtaIcon ? (
                      <Link
                        to={headerCta.to}
                        onClick={() => setMobileOpen(false)}
                        className="site-header__drawer-link"
                      >
                        <CtaIcon aria-hidden />
                        {t(headerCta.labelKey)}
                      </Link>
                    ) : null}
                    {dashboardHref ? (
                      <Link
                        to={dashboardHref}
                        onClick={() => setMobileOpen(false)}
                        className="site-header__drawer-link"
                      >
                        <LayoutDashboard aria-hidden />
                        {t("nav.dashboard")}
                      </Link>
                    ) : null}
                  </>
                )}
              </div>
              <div className="site-header__drawer-footer space-y-3">
                <LanguageSwitcher variant="header" />
                {headerCta ? (
                  <Link
                    to={headerCta.to}
                    onClick={() => setMobileOpen(false)}
                    className={`${btnPrimary} w-full justify-center`}
                  >
                    {t(headerCta.labelKey)}
                  </Link>
                ) : !isAuthenticated ? (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className={`${btnPrimary} w-full justify-center`}
                  >
                    {t("nav.signIn")}
                  </Link>
                ) : null}
              </div>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
