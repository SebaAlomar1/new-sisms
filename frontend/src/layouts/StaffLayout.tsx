import { useTranslation } from "react-i18next";
import { LayoutDashboard, ListTodo } from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";

/** Approver staff area — /employee (employee@sisms.local) */
export function StaffLayout() {
  const { t } = useTranslation();

  return (
    <DashboardLayout
      sidebarId="staff-sidebar"
      brandLabel={t("staff.brand")}
      BrandIcon={LayoutDashboard}
      navSections={[
        {
          items: [
            { to: "/employee", icon: LayoutDashboard, label: t("staff.navDashboard"), end: true },
            { to: "/employee/incidents", icon: ListTodo, label: t("staff.navIncidents") },
          ],
        },
      ]}
    />
  );
}
