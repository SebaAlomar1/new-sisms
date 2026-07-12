import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { IncidentsListFilters } from "../../api/hooks/useIncidents";
import { departmentLabel, useServiceDepartments } from "../../api/hooks/useDepartments";
import { useAppSelector } from "../../hooks/useAppSelector";
import { dashboardControlSelect } from "../../theme/classes";
import { INCIDENT_STATUS_FILTER_OPTIONS } from "../../utils/incidentStatusFilters";

const PRIORITY_OPTIONS = [
  { value: "LOW", key: "incidents.priorityLow" },
  { value: "MEDIUM", key: "incidents.priorityMedium" },
  { value: "HIGH", key: "incidents.priorityHigh" },
] as const;

export type IncidentsTableToolbarState = IncidentsListFilters;

type Props = {
  value: IncidentsTableToolbarState;
  onChange: (next: IncidentsTableToolbarState) => void;
};

function ToolbarField({
  id,
  label,
  children,
  className = "",
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`incidents-table-toolbar__field ${className}`.trim()}>
      <label htmlFor={id} className="incidents-table-toolbar__field-label">
        {label}
      </label>
      {children}
    </div>
  );
}

export function IncidentsTableToolbar({ value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const departments = useServiceDepartments(cityId);

  const patch = (partial: Partial<IncidentsTableToolbarState>) => {
    onChange({ ...value, ...partial });
  };

  const departmentOptions = departments.data ?? [];

  return (
    <div className="incidents-table-toolbar">
      <ToolbarField id="incidents-filter-status" label={t("incidents.filterStatusHeading")}>
        <select
          id="incidents-filter-status"
          className={dashboardControlSelect}
          value={
            value.statusGroup
              ? `group:${value.statusGroup}`
              : value.status ?? ""
          }
          onChange={(e) => {
            const v = e.target.value;
            if (v.startsWith("group:")) {
              const group = v.slice(6);
              if (group === "resolved" || group === "pending" || group === "open") {
                patch({ statusGroup: group, status: undefined });
                return;
              }
            }
            patch({ status: v || undefined, statusGroup: undefined });
          }}
        >
          <option value="">{t("incidents.filterAll")}</option>
          <option value="group:pending">{t("incidents.filterGroupPending")}</option>
          <option value="group:resolved">{t("incidents.filterGroupResolved")}</option>
          <option value="group:open">{t("incidents.filterGroupOpen")}</option>
          {INCIDENT_STATUS_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.key)}
            </option>
          ))}
        </select>
      </ToolbarField>
      <ToolbarField id="incidents-filter-priority" label={t("incidents.filterPriorityHeading")}>
        <select
          id="incidents-filter-priority"
          className={dashboardControlSelect}
          value={value.priority ?? ""}
          onChange={(e) => patch({ priority: e.target.value || undefined })}
        >
          <option value="">{t("incidents.filterAll")}</option>
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {t(opt.key)}
            </option>
          ))}
        </select>
      </ToolbarField>
      <ToolbarField id="incidents-filter-department" label={t("incidents.filterDepartmentHeading")}>
        <select
          id="incidents-filter-department"
          className={dashboardControlSelect}
          value={value.serviceDepartmentId ?? ""}
          onChange={(e) =>
            patch({ serviceDepartmentId: e.target.value ? Number(e.target.value) : undefined })
          }
          disabled={departments.isLoading || (cityId == null && departmentOptions.length === 0)}
        >
          <option value="">{t("incidents.filterAll")}</option>
          {departmentOptions.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {departmentLabel(dept, i18n.language)}
            </option>
          ))}
        </select>
      </ToolbarField>
      <ToolbarField id="incidents-filter-sort" label={t("incidents.sortOrderHeading")}>
        <select
          id="incidents-filter-sort"
          className={dashboardControlSelect}
          value={value.sort ?? "newest"}
          onChange={(e) => patch({ sort: e.target.value as IncidentsListFilters["sort"] })}
        >
          <option value="newest">{t("incidents.sortNewest")}</option>
          <option value="oldest">{t("incidents.sortOldest")}</option>
          <option value="priority">{t("incidents.sortPriority")}</option>
        </select>
      </ToolbarField>
    </div>
  );
}
