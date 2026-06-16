import { useTranslation } from "react-i18next";
import { BookMarked, LayoutDashboard, ListTodo } from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";

export function TechnicianLayout() {
  const { t } = useTranslation();

  return (
    <DashboardLayout
      sidebarId="tech-sidebar"
      brandLabel={t("tech.brand")}
      BrandIcon={ListTodo}
      navSections={[
        {
          items: [
        { to: "/tech", icon: LayoutDashboard, label: t("tech.navDashboard"), end: true },
        { to: "/tech/incidents", icon: ListTodo, label: t("tech.navIncidents") },
        { to: "/tech/kb/draft", icon: BookMarked, label: t("tech.navKbDraft") },
          ],
        },
      ]}
    />
  );
}
