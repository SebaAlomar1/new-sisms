import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuditLogsPaged } from "../../api/hooks/useAuditLogs";
import { departmentLabel } from "../../api/hooks/useDepartments";
import { DataTable, type Column } from "../../components/common/DataTable";
import { PageHeader } from "../../components/layout/PageHeader";
import { btnSecondary, incidentTitleLink, textError, typeSmall } from "../../theme/classes";
import type { AuditLogRow } from "../../api/hooks/useAuditLogs";

export function AdminAuditLogsPage() {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const { data, isLoading, isError } = useAuditLogsPaged({ page, pageSize });

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const columns: Column<AuditLogRow>[] = [
    {
      key: "at",
      header: t("audit.colWhen"),
      hideOnMobile: true,
      render: (row) => new Date(row.createdAt).toLocaleString(i18n.language),
    },
    {
      key: "incident",
      header: t("audit.colIncident"),
      render: (row) => (
        <Link
          className={incidentTitleLink}
          to={`/admin/incidents/${row.incident.id}`}
          title={row.incident.title}
        >
          {row.incident.title?.trim() ? row.incident.title : "—"}
        </Link>
      ),
    },
    {
      key: "department",
      header: t("audit.colDepartment"),
      hideOnMobile: true,
      render: (row) =>
        row.incident.serviceDepartment
          ? departmentLabel(row.incident.serviceDepartment, i18n.language)
          : "—",
    },
    { key: "action", header: t("audit.colAction"), render: (row) => row.action },
    {
      key: "actor",
      header: t("audit.colActor"),
      hideOnMobile: true,
      render: (row) => `${row.actor.fullName} (${row.actor.role})`,
    },
    {
      key: "change",
      header: t("audit.colChange"),
      hideOnMobile: true,
      render: (row) => (
        <span className={`${typeSmall} text-text-secondary`}>
          {row.oldValue ?? "—"} → {row.newValue ?? "—"}
        </span>
      ),
    },
  ];

  const pagination =
    total > 0 ? (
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
      <PageHeader title={t("audit.title")} lead={t("audit.lead")} revealTitle={false} />
      {isError ? <p className={textError}>{t("audit.failed")}</p> : null}
      <DataTable
        caption={t("audit.title")}
        columns={columns}
        rows={rows}
        isLoading={isLoading}
        emptyMessage={t("audit.empty")}
        rowKey={(row) => row.id}
        pagination={pagination}
      />
    </div>
  );
}
