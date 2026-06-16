import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LockKeyhole } from "lucide-react";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { PublicPasswordField } from "../components/public/PublicUi";

type Form = { password: string };

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState } = useForm<Form>();

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    if (!token) {
      setError(t("auth.resetTokenMissing"));
      return;
    }
    try {
      await api.post("/api/auth/reset-password", { token, password: values.password });
      setDone(true);
      window.setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (e) {
      if (axios.isAxiosError(e)) {
        setError(e.response?.data?.error?.message ?? t("auth.resetPasswordFailed"));
      } else {
        setError(t("auth.resetPasswordFailed"));
      }
    }
  });

  const password = register("password", { required: true, minLength: 8 });

  return (
    <AuthScreenShell title={t("auth.resetPasswordTitle")} hint={t("auth.resetPasswordHint")}>
      {done ? (
        <p className="portal-alert portal-alert--success">{t("auth.resetPasswordSuccess")}</p>
      ) : (
        <form className="portal-auth-form" onSubmit={onSubmit} noValidate>
          <PublicPasswordField
            id="new-password"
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
          <button type="submit" className="portal-auth-submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? t("auth.saving") : t("auth.resetPasswordBtn")}
          </button>
        </form>
      )}
      <p className="portal-auth-footer">
        <Link className="portal-auth-link" to="/login">
          {t("auth.backToSignIn")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
