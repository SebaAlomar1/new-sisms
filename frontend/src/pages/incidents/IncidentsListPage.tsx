import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye } from "lucide-react";
import { departmentLabel } from "../../api/hooks/useDepartments";
import axios from "axios";
import type { TFunction } from "i18next";
import { useIncidentsPaged } from "../../api/hooks/useIncidents";
import { useAppSelector } from "../../hooks/useAppSelector";
import { DataTable, type Column } from "../../components/common/DataTable";
import { IncidentsTableToolbar, type IncidentsTableToolbarState } from "../../components/incidents/IncidentsTableToolbar";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { StatusBadge } from "../../components/common/StatusBadge";
import { PageHeader } from "../../components/layout/PageHeader";
import { btnSecondary, premiumPageTitle, premiumTitleLink, textError } from "../../theme/classes";
import { incidentEndAt, type IncidentListItem } from "../../types/incident";
import { categoryLabel } from "../../utils/categoryLabel";
import { isIncidentStatusGroup } from "../../utils/incidentStatusGroups";

const INCIDENTS_PAGE_SIZE = 20;

function formatIncidentsError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
      return t("errors.network");
    }
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

function parseToolbar(params: URLSearchParams): IncidentsTableToolbarState {
  const sort = params.get("sort");
  const departmentRaw = params.get("serviceDepartmentId") ?? params.get("categoryId");
  const statusGroupRaw = params.get("statusGroup");
  const statusGroup = isIncidentStatusGroup(statusGroupRaw) ? statusGroupRaw : undefined;
  return {
    sort: sort === "oldest" || sort === "priority" ? sort : "newest",
    status: statusGroup ? undefined : params.get("status") || undefined,
    statusGroup,
    priority: params.get("priority") || undefined,
    serviceDepartmentId: departmentRaw ? Number(departmentRaw) : undefined,
  };
}

function syncUrlParams(params: URLSearchParams, page: number, toolbar: IncidentsTableToolbarState) {
  params.set("page", String(page));
  params.set("sort", toolbar.sort ?? "newest");
  params.delete("search");
  params.delete("categoryId");
  if (toolbar.statusGroup) {
    params.set("statusGroup", toolbar.statusGroup);
    params.delete("status");
  } else {
    params.delete("statusGroup");
    if (toolbar.status) params.set("status", toolbar.status);
    else params.delete("status");
  }
  if (toolbar.priority) params.set("priority", toolbar.priority);
  else params.delete("priority");
  if (toolbar.serviceDepartmentId) params.set("serviceDepartmentId", String(toolbar.serviceDepartmentId));
  else params.delete("serviceDepartmentId");
  params.delete("pageSize");
}

export function IncidentsListPage({ basePath, titleKey }: { basePath: string; titleKey: string }) {
  const { t, i18n } = useTranslation();
  const cityId = useAppSelector((s) => s.city.selectedCityId);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get("page")) || 1));
  const [toolbar, setToolbar] = useState<IncidentsTableToolbarState>(() => parseToolbar(searchParams));

  useEffect(() => {
    setPage(1);
  }, [toolbar.status, toolbar.statusGroup, toolbar.priority, toolbar.serviceDepartmentId, toolbar.sort]);

  useEffect(() => {
    setToolbar((prev) =>
      prev.serviceDepartmentId != null ? { ...prev, serviceDepartmentId: undefined } : prev
    );
    setPage(1);
  }, [cityId]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    syncUrlParams(next, page, toolbar);
    setSearchParams(next, { replace: true });
  }, [page, toolbar]); // eslint-disable-line react-hooks/exhaustive-deps

  const queryParams = useMemo(
    () => ({
      page,
      pageSize: INCIDENTS_PAGE_SIZE,
      status: toolbar.statusGroup ? undefined : toolbar.status,
      statusGroup: toolbar.statusGroup,
      priority: toolbar.priority,
      serviceDepartmentId: toolbar.serviceDepartmentId,
      sort: toolbar.sort,
      ...(cityId != null && basePath !== "/tech" ? { cityId } : {}),
    }),
    [page, toolbar, cityId, basePath]
  );

  const { data, isLoading, isError, error } = useIncidentsPaged<IncidentListItem>(queryParams);
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / INCIDENTS_PAGE_SIZE));

  const showAssignment = basePath === "/tech" || basePath === "/admin";

  const columns: Column<IncidentListItem>[] = [
    {
      key: "department",
      header: t("incidents.colDepartment"),
      hideOnMobile: true,
      render: (row) =>
        row.serviceDepartment ? departmentLabel(row.serviceDepartment, i18n.language) : "—",
    },
    {
      key: "title",
      header: t("incidents.colTitle"),
      render: (row) => (
        <Link
          className={premiumTitleLink}
          to={`${basePath}/incidents/${row.id}`}
          onClick={(e) => e.stopPropagation()}
          title={row.title}
        >
          {row.title?.trim() ? row.title : "—"}
        </Link>
      ),
    },
    ...(showAssignment
      ? [
          {
            key: "assignment",
            header: t("incidents.colAssignment"),
            hideOnMobile: true,
            render: (row: IncidentListItem) => row.technician?.fullName ?? "—",
          } as Column<IncidentListItem>,
        ]
      : []),
    {
      key: "status",
      header: t("incidents.colStatus"),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "priority",
      header: t("incidents.colPriority"),
      render: (row) => <PriorityIcon priority={row.priority} />,
    },
    {
      key: "category",
      header: t("incidents.colCategory"),
      hideOnMobile: true,
      render: (row) => categoryLabel(row.category, i18n.language, t),
    },
    {
      key: "createdAt",
      header: t("incidents.colCreated"),
      hideOnMobile: true,
      render: (row) => (
        <span className="tabular-nums">{new Date(row.createdAt).toLocaleString(i18n.language)}</span>
      ),
    },
    {
      key: "closedAt",
      header: t("incidents.colEnded"),
      hideOnMobile: true,
      render: (row) => {
        const ended = incidentEndAt(row);
        return ended ? (
          <span className="tabular-nums">{new Date(ended).toLocaleString(i18n.language)}</span>
        ) : (
          "—"
        );
      },
    },
  ];

  const pagination = total > 0 ? (
    <div className="incidents-table-pagination">
      <span>{t("incidents.totalCount", { count: total })}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={btnSecondary}
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          {t("incidents.prevPage")}
        </button>
        <span>{t("incidents.pageOf", { page, totalPages })}</span>
        <button
          type="button"
          className={btnSecondary}
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        >
          {t("incidents.nextPage")}
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-6">
      <PageHeader title={t(titleKey)} revealTitle={false} titleClassName={premiumPageTitle} />

      <IncidentsTableToolbar value={toolbar} onChange={setToolbar} />

      {isError ? (
        <p className={textError}>{t("incidents.failed", { message: formatIncidentsError(error, t) })}</p>
      ) : null}

      <DataTable
        caption={t(titleKey)}
        columns={columns}
        rows={rows}
        isLoading={isLoading}
        emptyMessage={t("incidents.empty")}
        emptyDescription={t("incidents.emptyDescription")}
        rowKey={(row) => row.id}
        onRowClick={(row) => navigate(`${basePath}/incidents/${row.id}`)}
        pagination={pagination}
        getRowActions={(row) => [
          {
            label: t("ui.viewDetails"),
            icon: <Eye className="h-4 w-4" aria-hidden />,
            onClick: () => navigate(`${basePath}/incidents/${row.id}`),
          },
        ]}
      />
    </div>
  );
}
