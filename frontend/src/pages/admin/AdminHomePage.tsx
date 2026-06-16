import { useTranslation } from "react-i18next";
import { cityLabel, useCities } from "../../api/hooks/useCities";
import {
  useDashboard,
  useDepartmentPriorityPerformance,
} from "../../api/hooks/useSystem";
import { DepartmentPriorityPerformanceTable } from "../../components/analytics/DepartmentPriorityPerformanceTable";
import { DepartmentPerformanceChart } from "../../components/analytics/DepartmentPerformanceChart";
import { TechnicianWorkloadChart } from "../../components/analytics/TechnicianWorkloadChart";
import { CityNameDisplay } from "../../components/city/CityNameDisplay";
import { CitySwitcher } from "../../components/city/CitySwitcher";
import { CityRequestsPanel } from "../../components/city/CityRequestsPanel";
import { CityResolutionStatsPanel } from "../../components/dashboard/CityResolutionStatsPanel";
import { DashboardKpiGrid } from "../../components/dashboard/DashboardKpiGrid";
import { DashboardPageMotion, DashboardSectionMotion } from "../../components/dashboard/DashboardPageMotion";
import { IncidentsOverviewChart } from "../../components/dashboard/IncidentsOverviewChart";
import { StatusOverviewWidget } from "../../components/dashboard/StatusOverviewWidget";
import { useAppSelector } from "../../hooks/useAppSelector";
import { adminZoneForUser } from "../../utils/authPaths";
import { dashboardGridGap, dashboardPageShell } from "../../theme/classes";
import type { AdminDashboardPayload, DepartmentPriorityPerfRow } from "../../types/dashboard";

export function AdminHomePage() {
  const { t, i18n } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const isSystemAdmin = user ? adminZoneForUser(user) === "system" : false;
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const citiesQuery = useCities();
  const dash = useDashboard(cityId);
  const deptPerf = useDepartmentPriorityPerformance(cityId);

  const d = dash.data as AdminDashboardPayload | undefined;
  const selectedCity = citiesQuery.data?.find((c) => c.id === cityId);
  const cityName = selectedCity ? cityLabel(selectedCity, i18n.language) : "";

  const kpiData = d
    ? {
        totalIncidents: d.totalIncidents,
        slaBreaches: d.slaBreaches,
        averageResolutionDays: d.averageResolutionDays,
        byStatus: d.byStatus ?? [],
      }
    : undefined;

  return (
    <DashboardPageMotion className={dashboardPageShell}>
      <p className="text-sm font-medium text-text-secondary lg:hidden">
        {t("admin.homeLead")}
      </p>

      {isSystemAdmin ? (
        <DashboardSectionMotion>
          <CityRequestsPanel />
        </DashboardSectionMotion>
      ) : null}

      {cityId == null ? (
        <div className="space-y-4 rounded-xl border border-border/60 bg-bg-secondary/60 px-4 py-6 text-center">
          <p className="text-sm text-text-muted">{t("city.selectRequired")}</p>
          {isSystemAdmin ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <CitySwitcher showAddCity />
            </div>
          ) : (
            <div className="flex justify-center">
              <CityNameDisplay />
            </div>
          )}
        </div>
      ) : (
        <>
          {cityName ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-primary">
                {t("city.dashboardFor", { city: cityName })}
              </p>
              {isSystemAdmin ? <CitySwitcher showAddCity /> : <CityNameDisplay />}
            </div>
          ) : null}

          <DashboardSectionMotion>
            <DashboardKpiGrid
              loading={dash.isLoading}
              error={dash.isError ? dash.error : undefined}
              data={kpiData}
            />
          </DashboardSectionMotion>

          <DashboardSectionMotion>
            <div className={`grid grid-cols-1 lg:grid-cols-3 ${dashboardGridGap}`}>
              <div className="min-w-0 lg:col-span-2">
                <IncidentsOverviewChart cityId={cityId} />
              </div>
              {d ? <StatusOverviewWidget byStatus={d.byStatus ?? []} /> : null}
            </div>
          </DashboardSectionMotion>

          <DashboardSectionMotion>
            <DepartmentPriorityPerformanceTable
              rows={(deptPerf.data ?? []) as DepartmentPriorityPerfRow[]}
              loading={deptPerf.isLoading}
              error={deptPerf.isError}
              badge={isSystemAdmin ? t("analytics.scopeAdmin") : t("analytics.scopeStaff")}
            />
          </DashboardSectionMotion>

          {d ? (
            <DashboardSectionMotion>
              <div className={`grid grid-cols-1 gap-6 lg:grid-cols-2 ${dashboardGridGap}`}>
                <DepartmentPerformanceChart rows={d.byDepartment ?? []} />
                <TechnicianWorkloadChart rows={d.technicianPerformance ?? []} />
              </div>
            </DashboardSectionMotion>
          ) : null}

          {d ? (
            <DashboardSectionMotion>
              <CityResolutionStatsPanel cityId={cityId} />
            </DashboardSectionMotion>
          ) : null}
        </>
      )}
    </DashboardPageMotion>
  );
}
