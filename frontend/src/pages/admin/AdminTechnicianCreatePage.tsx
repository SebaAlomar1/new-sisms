import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useCreateTechnician } from "../../api/hooks/useUsers";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { formatApiError } from "../../utils/formatApiError";
import {
  alertSuccess,
  linkBack,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  textError,
} from "../../theme/classes";

type Form = { fullName: string; email: string; password: string; department: string };

export function AdminTechnicianCreatePage() {
  const { t } = useTranslation();
  const create = useCreateTechnician();
  const [done, setDone] = useState(false);
  const { register, handleSubmit, reset, formState } = useForm<Form>({
    defaultValues: { fullName: "", email: "", password: "", department: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setDone(false);
    await create.mutateAsync(values);
    setDone(true);
    reset();
  });

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Link to="/admin/users" className={`${linkBack} gap-1.5`}>
        <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
        {t("admin.technBackList")}
      </Link>
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <UserPlus className={`h-6 w-6 ${sectionIconPrimary}`} aria-hidden />
          {t("admin.technCreateTitle")}
        </h1>
        <p className={pageLead}>{t("admin.technCreateLead")}</p>
      </div>

      {done ? <p className={alertSuccess}>{t("admin.technCreateSuccess")}</p> : null}

      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="fullName">{t("auth.fullName")}</Label>
          <Input id="fullName" autoComplete="name" {...register("fullName", { required: true })} />
        </div>
        <div>
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" autoComplete="off" {...register("email", { required: true })} />
        </div>
        <div>
          <Label htmlFor="department">{t("auth.department")}</Label>
          <Input id="department" {...register("department", { required: true })} />
        </div>
        <div>
          <Label htmlFor="password">{t("auth.passwordMin")}</Label>
          <Input id="password" type="password" autoComplete="new-password" {...register("password", { required: true, minLength: 8 })} />
        </div>
        {create.isError ? (
          <p className={textError}>{t("admin.technCreateError", { message: formatApiError(create.error, t) })}</p>
        ) : null}
        <Button type="submit" disabled={formState.isSubmitting || create.isPending}>
          {create.isPending ? t("admin.technCreateSaving") : t("admin.technCreateSubmit")}
        </Button>
      </form>
    </div>
  );
}
