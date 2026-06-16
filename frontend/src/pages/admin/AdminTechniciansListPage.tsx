import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, Users } from "lucide-react";
import { useTechnicians } from "../../api/hooks/useUsers";
import { formatApiError } from "../../utils/formatApiError";
import {
  btnPrimary,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  premiumTable,
  premiumTableCell,
  premiumTableHead,
  premiumTableRow,
  premiumTableShell,
  tableHead,
  textError,
} from "../../theme/classes";

export function AdminTechniciansListPage() {
  const { t } = useTranslation();
  const q = useTechnicians();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={`flex items-center gap-2 ${pageTitle}`}>
            <Users className={`h-6 w-6 ${sectionIconPrimary}`} aria-hidden />
            {t("admin.technTitle")}
          </h1>
          <p className={pageLead}>{t("admin.technLead")}</p>
        </div>
        <Link to="/admin/technicians/new" className={`${btnPrimary} gap-2`}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          {t("admin.technAdd")}
        </Link>
      </div>

      {q.isLoading ? <p className={mutedText}>{t("admin.technLoading")}</p> : null}
      {q.isError ? (
        <p className={textError}>{t("admin.technError", { message: formatApiError(q.error, t) })}</p>
      ) : null}

      {q.data && q.data.length === 0 ? <p className={mutedText}>{t("admin.technEmpty")}</p> : null}

      {q.data && q.data.length > 0 ? (
        <div className={premiumTableShell}>
          <table className={premiumTable}>
            <thead className={tableHead}>
              <tr>
                <th className={premiumTableHead}>{t("admin.technColName")}</th>
                <th className={premiumTableHead}>{t("admin.technColEmail")}</th>
                <th className={premiumTableHead}>{t("admin.technColDept")}</th>
              </tr>
            </thead>
            <tbody>
              {q.data.map((row) => (
                <tr key={row.id} className={premiumTableRow}>
                  <td className={premiumTableCell}>{row.fullName}</td>
                  <td className={premiumTableCell}>{row.email}</td>
                  <td className={premiumTableCell}>{row.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
