import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { IncidentsListFilters } from "../../api/hooks/useIncidents";
import { useKbCategories } from "../../api/hooks/useKnowledgeBase";
import { dashboardControlSelect } from "../../theme/classes";
import { INCIDENT_STATUS_FILTER_OPTIONS } from "../../utils/incidentStatusFilters";
import { categoryLabel } from "../../utils/categoryLabel";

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
  const categories = useKbCategories();

  const patch = (partial: Partial<IncidentsTableToolbarState>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="incidents-table-toolbar">
      <ToolbarField id="incidents-filter-status" label={t("incidents.filterStatusHeading")}>
        <select
          id="incidents-filter-status"
          className={dashboardControlSelect}
          value={value.status ?? ""}
          onChange={(e) => patch({ status: e.target.value || undefined })}
        >
          <option value="">{t("incidents.filterAll")}</option>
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
          value={value.categoryId ?? ""}
          onChange={(e) => patch({ categoryId: e.target.value ? Number(e.target.value) : undefined })}
          disabled={categories.isLoading}
        >
          <option value="">{t("incidents.filterAll")}</option>
          {(categories.data ?? []).map((cat) => (
            <option key={cat.id} value={cat.id}>
              {categoryLabel(cat, i18n.language, t)}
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
