import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ListTodo } from "lucide-react";
import { StatusBadge } from "../common/StatusBadge";
import { DashboardWidget } from "./DashboardWidget";
import {
  dashboardControlSelect,
  premiumTable,
  premiumTableCell,
  premiumTableHead,
  premiumTableRow,
  premiumTableShell,
  tableHead,
  tableScroll,
} from "../../theme/classes";
import { categoryLabel } from "../../utils/categoryLabel";

type IncidentRow = {
  id: number;
  title: string;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
  endTime?: string | null;
  category?: { name: string };
};

function formatDateTime(value: string | null | undefined, locale: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RecentIncidentsTable({
  incidents,
  basePath = "/admin",
  loading,
}: {
  incidents: IncidentRow[];
  basePath?: string;
  loading?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const rows = useMemo(() => {
    return [...incidents]
      .sort((a, b) => {
        const da = new Date(a.createdAt).getTime();
        const db = new Date(b.createdAt).getTime();
        return sort === "newest" ? db - da : da - db;
      })
      .slice(0, 8);
  }, [incidents, sort]);

  return (
    <DashboardWidget
      title={t("dashboard.recentIncidents")}
      titleIcon={ListTodo}
      interactive={false}
      noPadding
      bodyClassName="px-6 pb-6 sm:px-7 sm:pb-7"
    >
      <div className="mb-4 flex justify-end">
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
          className={dashboardControlSelect}
          aria-label={t("dashboard.sortBy")}
        >
          <option value="newest">{t("dashboard.sortNewest")}</option>
          <option value="oldest">{t("dashboard.sortOldest")}</option>
        </select>
      </div>

      <div className={premiumTableShell}>
        <div className={tableScroll}>
          <table className={premiumTable}>
            <thead className={tableHead}>
              <tr>
                <th className={premiumTableHead} scope="col">
                  {t("dashboard.colTitle")}
                </th>
                <th className={premiumTableHead} scope="col">
                  {t("dashboard.colCategory")}
                </th>
                <th className={`${premiumTableHead} hidden md:table-cell`} scope="col">
                  {t("dashboard.colExecutionTime")}
                </th>
                <th className={`${premiumTableHead} hidden md:table-cell`} scope="col">
                  {t("dashboard.colEndTime")}
                </th>
                <th className={premiumTableHead} scope="col">
                  {t("dashboard.colStatus")}
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className={`${premiumTableCell} text-center text-text-muted`}>
                    {t("analytics.loading")}
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className={`${premiumTableCell} text-center text-text-muted`}>
                    {t("dashboard.noIncidents")}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className={premiumTableRow}>
                    <td className={`${premiumTableCell} incidents-table__col-title`}>
                      <Link
                        to={`${basePath}/incidents/${row.id}`}
                        className="incidents-table__title-link"
                        title={row.title}
                      >
                        {row.title?.trim() ? row.title : "—"}
                      </Link>
                    </td>
                    <td className={premiumTableCell}>
                      {row.category?.name ? categoryLabel(row.category, i18n.language, t) : "—"}
                    </td>
                    <td className={`${premiumTableCell} hidden tabular-nums md:table-cell`}>
                      {formatDateTime(row.createdAt, i18n.language)}
                    </td>
                    <td className={`${premiumTableCell} hidden tabular-nums md:table-cell`}>
                      {formatDateTime(row.endTime ?? row.resolvedAt, i18n.language)}
                    </td>
                    <td className={premiumTableCell}>
                      <StatusBadge status={row.status} variant="dot" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardWidget>
  );
}
