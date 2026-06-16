 import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import {
  useAllUsers,
  useDeleteUser,
  useUpdateUserRole,
  type SystemUserRow,
  type UserRole,
} from "../../api/hooks/useUsers";
import { formatApiError } from "../../utils/formatApiError";
import { DataTable, type Column } from "../../components/common/DataTable";
import { Modal } from "../../components/ui/Modal";
import {
  alertError,
  btnDanger,
  btnPrimary,
  btnSecondary,
  label,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  select,
  textError,
  typeSmall,
} from "../../theme/classes";

const ROLES: UserRole[] = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];

function roleLabelKey(role: UserRole) {
  return `admin.usersRole_${role}` as const;
}

type UserRow = SystemUserRow & Record<string, unknown>;

export function AdminUsersPage() {
  const { t } = useTranslation();
  const q = useAllUsers();
  const update = useUpdateUserRole();
  const remove = useDeleteUser();
  const [editing, setEditing] = useState<SystemUserRow | null>(null);
  const [deleting, setDeleting] = useState<SystemUserRow | null>(null);
  const [role, setRole] = useState<UserRole>("EMPLOYEE");
  const [message, setMessage] = useState<string | null>(null);

  const rows = useMemo(() => (q.data ?? []) as UserRow[], [q.data]);

  const openEdit = (user: SystemUserRow) => {
    setMessage(null);
    setRole(user.role);
    setEditing(user);
  };

  const openDelete = (user: SystemUserRow) => {
    setMessage(null);
    setDeleting(user);
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setMessage(null);
    try {
      await update.mutateAsync({ userId: editing.id, role });
      setEditing(null);
    } catch (err) {
      setMessage(formatApiError(err, t));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setMessage(null);
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (err) {
      setMessage(formatApiError(err, t));
    }
  };

  const columns: Column<UserRow>[] = [
    {
      key: "fullName",
      header: t("admin.technColName"),
      render: (row) => <span className="font-semibold text-text-main">{row.fullName}</span>,
    },
    {
      key: "email",
      header: t("admin.technColEmail"),
      hideOnMobile: true,
      render: (row) => <span className="truncate text-text-secondary">{row.email}</span>,
    },
    {
      key: "department",
      header: t("admin.technColDept"),
      hideOnMobile: true,
      render: (row) => row.department,
    },
    {
      key: "role",
      header: t("admin.usersColRole"),
      render: (row) => (
        <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 type-caption font-semibold text-primary ring-1 ring-primary/25">
          {t(roleLabelKey(row.role))}
        </span>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className={`flex items-center gap-2 ${pageTitle}`}>
            <Users className={`h-6 w-6 shrink-0 ${sectionIconPrimary}`} aria-hidden />
            {t("admin.usersTitle")}
          </h1>
          <p className={pageLead}>{t("admin.usersLead")}</p>
        </div>
        <Link to="/admin/technicians/new" className={`${btnPrimary} gap-2`}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          <span>{t("admin.technAdd")}</span>
        </Link>
      </div>

      {q.isError ? (
        <p className={textError}>{t("admin.usersError", { message: formatApiError(q.error, t) })}</p>
      ) : null}

      <DataTable
        caption={t("admin.usersTitle")}
        columns={columns}
        rows={rows}
        isLoading={q.isLoading}
        emptyMessage={t("admin.usersEmpty")}
        rowKey={(row) => row.id}
        getRowActions={(row) => [
          {
            label: t("admin.usersEditBtnShort"),
            icon: <Pencil className="h-4 w-4" aria-hidden />,
            onClick: () => openEdit(row),
          },
          {
            label: t("admin.usersDeleteBtnShort"),
            icon: <Trash2 className="h-4 w-4" aria-hidden />,
            destructive: true,
            onClick: () => openDelete(row),
          },
        ]}
      />

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t("admin.usersEditTitle")}
        description={editing?.fullName}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              form="edit-user-role-form"
              className={btnPrimary}
              disabled={update.isPending}
            >
              {update.isPending ? t("admin.usersEditSaving") : t("admin.usersEditSave")}
            </button>
          </>
        }
      >
        <form id="edit-user-role-form" onSubmit={submitEdit} className="space-y-4">
          <div>
            <label htmlFor="user-role" className={label}>
              {t("admin.usersColRole")}
            </label>
            <select
              id="user-role"
              className={select}
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t(roleLabelKey(r))}
                </option>
              ))}
            </select>
          </div>
          {message && editing ? <p className={alertError}>{message}</p> : null}
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("admin.usersDeleteTitle")}
        description={t("admin.usersDeleteLead", { name: deleting?.fullName ?? "" })}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setDeleting(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className={btnDanger}
              disabled={remove.isPending}
              onClick={() => void confirmDelete()}
            >
              {remove.isPending ? t("admin.usersDeleteSaving") : t("admin.usersDeleteConfirm")}
            </button>
          </>
        }
      >
        <p className={`${typeSmall} text-text-secondary`}>{t("admin.usersDeleteWarning")}</p>
        {message && deleting ? <p className={`mt-3 ${alertError}`}>{message}</p> : null}
      </Modal>
    </div>
  );
}
