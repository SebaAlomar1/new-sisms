import { useTranslation } from "react-i18next";
import { BookOpen, ClipboardPlus, LayoutDashboard, ListTodo } from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";

/** Citizen / reporter area — /user */
export function UserLayout() {
  const { t } = useTranslation();

  return (
    <DashboardLayout
      sidebarId="user-sidebar"
      brandLabel={t("user.brand")}
      BrandIcon={LayoutDashboard}
      navSections={[
        {
          items: [
            { to: "/user", icon: LayoutDashboard, label: t("user.navDashboard"), end: true },
            { to: "/user/report", icon: ClipboardPlus, label: t("user.navReport") },
            { to: "/user/incidents", icon: ListTodo, label: t("user.navIncidents") },
            { to: "/user/knowledge", icon: BookOpen, label: t("user.navKb") },
          ],
        },
      ]}
    />
  );
}
