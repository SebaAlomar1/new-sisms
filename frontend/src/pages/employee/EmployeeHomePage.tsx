import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ClipboardPlus, Clock, LayoutDashboard } from "lucide-react";
import { useIncidentsRecent } from "../../api/hooks/useIncidents";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import { useDashboardSummary } from "../../api/hooks/useSystem";
import { CityResolutionStatsPanel } from "../../components/dashboard/CityResolutionStatsPanel";
import { DashboardCharts } from "../../components/analytics";
import { DashboardKpiGrid } from "../../components/dashboard/DashboardKpiGrid";
import { DashboardPageMotion, DashboardSectionMotion } from "../../components/dashboard/DashboardPageMotion";
import { PageHeader } from "../../components/layout/PageHeader";
import { ChartSkeletonGrid } from "../../components/ui/Skeleton";
import { useAppSelector } from "../../hooks/useAppSelector";
import { StatusBadge } from "../../components/common/StatusBadge";
import type { RoleDashboardSummary } from "../../types/dashboard";
import {
  btnPrimary,
  btnSecondary,
  cardPadding,
  dashIconSm,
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

type IncidentRow = {
  id: number;
  title: string;
  status: string;
  createdAt: string;
};

export function EmployeeHomePage() {
  const { t, i18n } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const selectedCity = citiesQuery.data?.find((c) => c.id === cityId);
  const cityName = selectedCity ? cityLabel(selectedCity, i18n.language) : "";
  const summary = useDashboardSummary(cityId);
  const s = summary.data as RoleDashboardSummary | undefined;
  const incidents = useIncidentsRecent<IncidentRow>(6, cityId);
  const rows = useMemo(() => incidents.data ?? [], [incidents.data]);
  const stats = useMemo(() => {
    const closedStatuses = new Set([
      "CLOSED",
      "RESOLVED",
      "COMPLETED",
      "CLOSED_WITHOUT_SOLUTION",
      "CANCELLED_BY_CITIZEN",
    ]);
    const byStatus = s?.byStatus ?? [];
    let closed = 0;
    let open = 0;
    for (const row of byStatus) {
      if (closedStatuses.has(row.status)) closed += row.count;
      else open += row.count;
    }
    return { total: s?.totalIncidents ?? 0, closed, open };
  }, [s]);

  return (
    <DashboardPageMotion className={dashboardPageShell}>
      <PageHeader
        title={t("user.homeTitle")}
        lead={
          cityName
            ? t("city.dashboardFor", { city: cityName })
            : t("user.homeLead", { role: t(`roles.${user?.role ?? "EMPLOYEE"}`) })
        }
        actions={
          <>
            <Link to="/user/report" className={`${btnPrimary} gap-3`}>
              <ClipboardPlus className={dashIconSm} aria-hidden />
              {t("user.reportIssue")}
              <ArrowRight className={`${dashIconSm} opacity-80 rtl:rotate-180`} aria-hidden />
            </Link>
            <Link to="/user/incidents" className={`${btnSecondary} gap-3`}>
              <LayoutDashboard className={dashIconSm} aria-hidden />
              {t("user.myIncidents")}
            </Link>
            <Link to="/user/knowledge" className={`${btnSecondary} gap-3`}>
              <BookOpen className={dashIconSm} aria-hidden />
              {t("user.knowledgeBase")}
            </Link>
          </>
        }
      />

      <DashboardSectionMotion>
        <DashboardKpiGrid
          loading={summary.isLoading}
          error={summary.isError ? summary.error : undefined}
          data={s}
          incidentsPath="/user/incidents"
        />
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <div className={dashboardMiniStatGrid}>
          <Link to="/user/incidents" className={`${dashboardMiniStatCard} block no-underline`}>
            <p className={dashboardMetricLabel}>
              {t("user.myReportsCount")}
            </p>
            <p className={dashboardMetricValue}>{stats.total}</p>
          </Link>
          <Link
            to="/user/incidents?statusGroup=open"
            className={`${dashboardMiniStatCard} block border-primary/40 bg-primary-soft/40 no-underline`}
          >
            <p className={dashboardMetricLabel}>
              {t("user.openReportsCount")}
            </p>
            <p className={`${dashboardMetricValue} text-primary`}>{stats.open}</p>
          </Link>
          <Link
            to="/user/incidents?statusGroup=resolved"
            className={`${dashboardMiniStatCard} block border-success/35 bg-success/10 no-underline`}
          >
            <p className={dashboardMetricLabel}>
              {t("user.closedReportsCount")}
            </p>
            <p className={`${dashboardMetricValue} text-success`}>{stats.closed}</p>
          </Link>
        </div>
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <section className={cardPadding} aria-label={t("user.recentTimeline")}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={dashboardSectionTitle}>{t("user.recentTimeline")}</h2>
            <Link to="/user/report" className={`${btnPrimary} gap-3 text-sm`}>
              <ClipboardPlus className={dashIconSm} aria-hidden />
              {t("user.reportIssue")}
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {incidents.isLoading ? (
              <p className={`text-sm ${mutedText}`}>{t("user.recentLoading")}</p>
            ) : null}
            {rows.slice(0, 6).map((r) => (
              <Link key={r.id} to={`/user/incidents/${r.id}`} className={dashboardQueueRow}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className={incidentTitleQueue} title={r.title}>
                    {r.title?.trim() ? r.title : "—"}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
                <p className={`mt-2 text-sm ${mutedText}`}>
                  {new Date(r.createdAt).toLocaleString(i18n.language.startsWith("ar") ? "ar-SY" : i18n.language)}
                </p>
              </Link>
            ))}
            {!incidents.isLoading && rows.length === 0 ? (
              <div className="employee-recent-empty" role="status">
                <div className="employee-recent-empty__content">
                  <Clock className="employee-recent-empty__icon" aria-hidden />
                  <p className="employee-recent-empty__text">{t("user.noReportsYet")}</p>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <CityResolutionStatsPanel cityId={cityId} />
      </DashboardSectionMotion>

      {summary.isLoading ? (
        <ChartSkeletonGrid />
      ) : s ? (
        <DashboardSectionMotion>
          <DashboardCharts scope="user" byStatus={s.byStatus} trend14={s.trend14} showTechnicianBar={false} />
        </DashboardSectionMotion>
      ) : null}
    </DashboardPageMotion>
  );
}
