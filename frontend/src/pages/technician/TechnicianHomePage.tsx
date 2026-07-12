import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertTriangle, ArrowRight, ListFilter, ListTodo } from "lucide-react";
import { useIncidentsRecent } from "../../api/hooks/useIncidents";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { useDashboardSummary } from "../../api/hooks/useSystem";
import { useAppSelector } from "../../hooks/useAppSelector";
import { DashboardCharts } from "../../components/analytics";
import { DashboardKpiGrid } from "../../components/dashboard/DashboardKpiGrid";
import { DashboardPageMotion, DashboardSectionMotion } from "../../components/dashboard/DashboardPageMotion";
import { PageHeader } from "../../components/layout/PageHeader";
import { ChartSkeletonGrid } from "../../components/ui/Skeleton";
import { StatusBadge } from "../../components/common/StatusBadge";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { departmentLabel } from "../../api/hooks/useDepartments";
import {
  btnPrimary,
  cardPadding,
  dashIconMd,
  dashIconSm,
  dashboardControlSelect,
  dashboardFilterWrap,
  dashboardMetricLabel,
  dashboardMetricValue,
  dashboardMiniStatCard,
  dashboardMiniStatGrid,
  dashboardPageShell,
  dashboardQueueRow,
  dashboardSectionTitle,
  incidentTitleQueue,
  mutedText,
} from "../../theme/classes";
import type { RoleDashboardSummary } from "../../types/dashboard";
import { INCIDENT_STATUS_FILTER_OPTIONS } from "../../utils/incidentStatusFilters";

type IncidentRow = {
  id: number;
  title: string;
  status: string;
  priority: string;
  createdAt: string;
  serviceDepartment?: { nameAr: string; nameEn: string } | null;
};

export function TechnicianHomePage() {
  const { t, i18n } = useTranslation();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const selectedCity = citiesQuery.data?.find((c) => c.id === cityId);
  const cityName = selectedCity ? cityLabel(selectedCity, i18n.language) : "";
  const summary = useDashboardSummary(cityId, { cityScoped: false });
  const s = summary.data as RoleDashboardSummary | undefined;
  const incidents = useIncidentsRecent<IncidentRow>(50, cityId, { cityScoped: false });
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [departmentFilter, setDepartmentFilter] = useState<string>("ALL");
  const [sortMode, setSortMode] = useState<"smart" | "newest" | "oldest">("smart");
  const rows = useMemo(() => incidents.data ?? [], [incidents.data]);

  const priorityWeight = (p: string) => (p === "HIGH" ? 3 : p === "MEDIUM" ? 2 : 1);
  const departmentOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: { nameAr: string; nameEn: string }[] = [];
    rows.forEach((r) => {
      const d = r.serviceDepartment;
      if (!d) return;
      const key = `${d.nameAr}|${d.nameEn}`;
      if (seen.has(key)) return;
      seen.add(key);
      list.push(d);
    });
    return list;
  }, [rows]);

  const filteredSorted = useMemo(() => {
    const filtered = rows.filter((r) => {
      const statusOk = statusFilter === "ALL" || r.status === statusFilter;
      const deptOk =
        departmentFilter === "ALL" || r.serviceDepartment?.nameAr === departmentFilter;
      return statusOk && deptOk;
    });
    const list = [...filtered];
    list.sort((a, b) => {
      if (sortMode === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortMode === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      const scoreA = priorityWeight(a.priority) * 100000 + new Date(a.createdAt).getTime() / 100000;
      const scoreB = priorityWeight(b.priority) * 100000 + new Date(b.createdAt).getTime() / 100000;
      return scoreB - scoreA;
    });
    return list;
  }, [departmentFilter, rows, sortMode, statusFilter]);

  const lateCount = rows.filter(
    (r) =>
      !["CLOSED", "RESOLVED", "COMPLETED", "CLOSED_WITHOUT_SOLUTION", "CANCELLED_BY_CITIZEN", "NEW"].includes(
        r.status
      )
  ).length;
  const criticalCount = rows.filter((r) => r.priority === "HIGH").length;

  return (
    <DashboardPageMotion className={dashboardPageShell}>
      <PageHeader
        title={t("tech.homeTitle")}
        lead={cityName ? t("city.dashboardFor", { city: cityName }) : t("tech.homeLead")}
        actions={
          <Link to="/tech/incidents" className={`${btnPrimary} gap-3`}>
            <ListTodo className={dashIconSm} aria-hidden />
            {t("tech.openIncidents")}
            <ArrowRight className={`${dashIconSm} opacity-80 rtl:rotate-180`} aria-hidden />
          </Link>
        }
      />

      <DashboardSectionMotion>
        <DashboardKpiGrid
          loading={summary.isLoading}
          error={summary.isError ? summary.error : undefined}
          data={s}
          incidentsPath="/tech/incidents"
        />
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <div className={dashboardMiniStatGrid}>
          <Link to="/tech/incidents" className={`${dashboardMiniStatCard} block no-underline`}>
            <p className={dashboardMetricLabel}>{t("tech.totalReports")}</p>
            <p className={dashboardMetricValue}>{rows.length}</p>
          </Link>
          <Link
            to="/tech/incidents?statusGroup=pending"
            className={`${dashboardMiniStatCard} block border-warning/40 bg-warning/5 no-underline`}
          >
            <p className={dashboardMetricLabel}>{t("tech.lateReports")}</p>
            <p className={`${dashboardMetricValue} text-warning`}>{lateCount}</p>
          </Link>
          <Link
            to="/tech/incidents?priority=HIGH"
            className={`${dashboardMiniStatCard} block border-error/40 bg-error/5 no-underline`}
          >
            <p className={dashboardMetricLabel}>{t("tech.criticalReports")}</p>
            <p className={`${dashboardMetricValue} flex items-center gap-2 text-error`}>
              <AlertTriangle className={dashIconMd} aria-hidden />
              {criticalCount}
            </p>
          </Link>
        </div>
      </DashboardSectionMotion>

      {summary.isLoading ? (
        <ChartSkeletonGrid />
      ) : s ? (
        <DashboardSectionMotion>
          <DashboardCharts scope="technician" byStatus={s.byStatus} trend14={s.trend14} showTechnicianBar={false} />
        </DashboardSectionMotion>
      ) : null}

      <DashboardSectionMotion>
        <section className={cardPadding}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={dashboardSectionTitle}>{t("tech.quickQueue")}</h2>
            <div className="flex flex-wrap gap-3">
              <div className={dashboardFilterWrap}>
                <ListFilter
                  className="pointer-events-none absolute inset-y-0 start-3 my-auto h-5 w-5 text-text-muted"
                  aria-hidden
                />
                <select
                  className={`${dashboardControlSelect} min-w-[11rem] ps-10`}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label={t("tech.filterStatus")}
                >
                  <option value="ALL">{t("tech.filterAll")}</option>
                  {INCIDENT_STATUS_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {t(opt.key)}
                    </option>
                  ))}
                </select>
              </div>
              <select
                className={`${dashboardControlSelect} min-w-[11rem]`}
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as typeof sortMode)}
                aria-label={t("tech.filterSort")}
              >
                <option value="smart">{t("tech.sortSmart")}</option>
                <option value="newest">{t("tech.sortNewest")}</option>
                <option value="oldest">{t("tech.sortOldest")}</option>
              </select>
              <select
                className={`${dashboardControlSelect} min-w-[11rem]`}
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                aria-label={t("tech.filterDepartment")}
              >
                <option value="ALL">{t("tech.filterDepartmentAll")}</option>
                {departmentOptions.map((dep) => (
                  <option key={`${dep.nameAr}|${dep.nameEn}`} value={dep.nameAr}>
                    {departmentLabel(dep, i18n.language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {filteredSorted.slice(0, 8).map((row) => (
              <Link key={row.id} to={`/tech/incidents/${row.id}`} className={dashboardQueueRow}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className={incidentTitleQueue} title={row.title}>
                    {row.title?.trim() ? row.title : "—"}
                  </p>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={row.status} />
                    <PriorityIcon priority={row.priority} />
                  </div>
                </div>
                <p className={`mt-2 text-sm ${mutedText}`}>{new Date(row.createdAt).toLocaleString()}</p>
              </Link>
            ))}
            {!incidents.isLoading && filteredSorted.length === 0 ? (
              <p className={mutedText}>{t("tech.noQueueItems")}</p>
            ) : null}
          </div>
        </section>
      </DashboardSectionMotion>
    </DashboardPageMotion>
  );
}
