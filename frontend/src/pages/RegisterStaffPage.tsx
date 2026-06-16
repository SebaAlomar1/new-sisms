import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BadgeCheck, Building2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { api } from "../api/axios";
import { useAppDispatch } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { resolvePostLoginPath } from "../utils/authPaths";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { RegisterBackToHubButton } from "../components/auth/RegisterBackToHubButton";
import { PublicIconField, PublicPasswordField } from "../components/public/PublicUi";

type Form = {
  fullName: string;
  email: string;
  password: string;
  department: string;
  employeeNumber: string;
};

function formatStaffRegisterError(e: unknown, t: (key: string) => string): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.networkShort");
    const body = e.response?.data as { error?: { message?: string } } | undefined;
    const msg = body?.error?.message;
    if (msg === "Email already registered") return t("auth.emailAlreadyRegistered");
    if (msg === "Employee number is required") return t("auth.staffEmployeeNumberRequired");
    if (msg === "Staff registration requires an official email or an approved employee number") {
      return t("auth.staffNotEligible");
    }
    return msg ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

export function RegisterStaffPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Form>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      department: "",
      employeeNumber: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const { data } = await api.post<{ user: AuthUser }>("/api/auth/register/staff", {
        fullName: values.fullName,
        email: values.email.trim(),
        password: values.password,
        department: values.department,
        employeeNumber: values.employeeNumber.trim(),
      });
      dispatch(setCredentials({ user: data.user }));
      navigate(resolvePostLoginPath(data.user), { replace: true });
    } catch (e) {
      setError(formatStaffRegisterError(e, t));
    }
  });

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSubmit(event);
  };

  const isBusy = formState.isSubmitting;
  const fullName = register("fullName", { required: true });
  const email = register("email", { required: true });
  const department = register("department", { required: true });
  const employeeNumber = register("employeeNumber", { required: true });
  const password = register("password", { required: true, minLength: 8 });

  return (
    <AuthScreenShell
      ariaBusy={isBusy}
      title={t("auth.registerStaffPageTitle")}
      hint={t("auth.registerStaffPageHint")}
      variant="register"
    >
      <p className="portal-alert portal-alert--info" role="note">
        {t("auth.staffVerificationNotice")}
      </p>

      <form className="portal-auth-form" onSubmit={onFormSubmit} noValidate autoComplete="off">
        <PublicIconField
          id="fullName"
          autoComplete="name"
          icon={UserRound}
          label={t("auth.fullName")}
          placeholder={t("auth.fullName")}
          name={fullName.name}
          ref={fullName.ref}
          onBlur={fullName.onBlur}
          onChange={fullName.onChange}
        />
        <PublicIconField
          id="department"
          icon={Building2}
          label={t("auth.department")}
          placeholder={t("auth.departmentPlaceholder")}
          name={department.name}
          ref={department.ref}
          onBlur={department.onBlur}
          onChange={department.onChange}
        />
        <PublicIconField
          id="employeeNumber"
          icon={BadgeCheck}
          label={t("auth.employeeNumber")}
          placeholder={t("auth.employeeNumberPlaceholder")}
          name={employeeNumber.name}
          ref={employeeNumber.ref}
          onBlur={employeeNumber.onBlur}
          onChange={employeeNumber.onChange}
        />
        <PublicIconField
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          icon={Mail}
          label={t("auth.staffEmail")}
          placeholder={t("auth.staffEmailPlaceholder")}
          name={email.name}
          ref={email.ref}
          onBlur={email.onBlur}
          onChange={email.onChange}
        />
        <PublicPasswordField
          id="password"
          autoComplete="new-password"
          icon={LockKeyhole}
          label={t("auth.passwordMin")}
          placeholder={t("auth.passwordPlaceholder")}
          name={password.name}
          ref={password.ref}
          onBlur={password.onBlur}
          onChange={password.onChange}
        />

        {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}

        <button type="submit" className="portal-auth-submit" disabled={isBusy}>
          {isBusy ? t("auth.creating") : t("auth.createStaffAccount")}
        </button>
      </form>

      <RegisterBackToHubButton />

      <p className="portal-auth-footer">
        {t("auth.haveAccount")}{" "}
        <Link className="portal-auth-link" to="/login">
          {t("auth.signInLink")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
