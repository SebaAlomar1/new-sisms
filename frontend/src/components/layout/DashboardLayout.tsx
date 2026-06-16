import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { setSidebarOpen, toggleSidebar, toggleSidebarCollapsed } from "../../store/uiSlice";
import {
  aside,
  dashboardMain,
  dashboardOverlay,
  dashboardSidebar,
  dashboardSidebarHeader,
  shellDashboard,
  sidebarSectionLabel,
} from "../../theme/classes";
import { RealtimeShell } from "../realtime/RealtimeLayouts";
import { PageTransition } from "../motion/PageTransition";
import { DashboardTopBar } from "../dashboard/DashboardTopBar";
import { SidebarItem } from "../dashboard/SidebarItem";
import { useCityScopeSync } from "../../hooks/useCityScopeSync";
import { useSessionCityFromProfile } from "../../hooks/useSessionCityFromProfile";

export type DashboardNavItem = {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
};

export type DashboardNavSection = {
  title?: string;
  items: DashboardNavItem[];
};

type DashboardLayoutProps = {
  sidebarId: string;
  brandLabel: string;
  BrandIcon: LucideIcon;
  navSections?: DashboardNavSection[];
  navItems?: DashboardNavItem[];
};

const SIDEBAR_EXPANDED = 260;
const SIDEBAR_COLLAPSED = 80;

export function DashboardLayout({
  sidebarId,
  brandLabel,
  BrandIcon,
  navSections = [],
  navItems,
}: DashboardLayoutProps) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );

  const sections = navSections.length > 0 ? navSections : [{ items: navItems ?? [] }];
  const isArabic = i18n.language.startsWith("ar");
  const textDir = isArabic ? "rtl" : "ltr";
  const sidebarShellClass = isArabic ? "dashboard-shell--sidebar-end" : "dashboard-shell--sidebar-start";
  const showSidebarLabels = isMobile ? mobileOpen : !collapsed;
  const iconOnlySidebar = !showSidebarLabels;

  useCityScopeSync();
  useSessionCityFromProfile();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => {
      setIsMobile(mq.matches);
      if (mq.matches) {
        dispatch(setSidebarOpen(false));
      }
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [dispatch]);

  const desktopWidth = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;
  const sidebarWidthPx = isMobile ? (mobileOpen ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED) : desktopWidth;

  const closeMobile = () => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      dispatch(setSidebarOpen(false));
    }
  };

  const handleSidebarToggle = () => {
    if (isMobile) {
      dispatch(toggleSidebar());
      return;
    }
    dispatch(toggleSidebarCollapsed());
  };

  const sidebarToggleLabel = isMobile
    ? mobileOpen
      ? t("employee.menuCollapse")
      : t("employee.menuToggle")
    : collapsed
      ? t("employee.menuExpand")
      : t("employee.menuCollapse");

  return (
    <RealtimeShell>
      <div
        className={`dashboard-shell ${sidebarShellClass} flex flex-row ${shellDashboard}`}
        dir="ltr"
        style={{ "--dash-sidebar-w": `${sidebarWidthPx}px` } as React.CSSProperties}
      >
        <AnimatePresence>
          {mobileOpen ? (
            <motion.button
              type="button"
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={dashboardOverlay}
              aria-label={t("employee.menuCollapse")}
              onClick={() => dispatch(setSidebarOpen(false))}
            />
          ) : null}
        </AnimatePresence>

        <div className="dashboard-content flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-[length:var(--header-height)]" dir={textDir}>
          <DashboardTopBar />
          <main id="main-content" className={dashboardMain} tabIndex={-1}>
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>

        <motion.aside
          id={sidebarId}
          aria-label={brandLabel}
          dir={textDir}
          data-sidebar-collapsed={iconOnlySidebar ? "true" : "false"}
          className={`${dashboardSidebar} ${aside}`}
          initial={false}
          animate={{
            width: sidebarWidthPx,
            x: 0,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
        >
          <button
            type="button"
            dir={textDir}
            className={`sidebar-brand-toggle ${dashboardSidebarHeader} ${iconOnlySidebar ? "justify-center px-0" : "gap-3 px-5"}`}
            onClick={handleSidebarToggle}
            aria-expanded={showSidebarLabels}
            aria-controls={sidebarId}
            aria-label={sidebarToggleLabel}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[image:var(--gradient-brand)] text-white shadow-sm">
              <BrandIcon className="h-[1.375rem] w-[1.375rem]" aria-hidden />
            </span>
            {showSidebarLabels ? (
              <span className="sidebar-brand-label truncate text-base font-semibold text-text-main" dir={textDir}>
                {brandLabel}
              </span>
            ) : null}
          </button>

          <nav dir={textDir} className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden px-3 py-2">
            {sections.map((section, sectionIndex) => (
              <div key={section.title ?? `section-${sectionIndex}`}>
                {section.title && !iconOnlySidebar ? (
                  <p className={sidebarSectionLabel}>{section.title}</p>
                ) : null}
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <SidebarItem
                      key={item.to}
                      to={item.to}
                      icon={item.icon}
                      label={item.label}
                      end={item.end}
                      collapsed={iconOnlySidebar}
                      onNavigate={closeMobile}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </motion.aside>
      </div>
    </RealtimeShell>
  );
}
