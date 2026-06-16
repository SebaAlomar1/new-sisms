import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail } from "lucide-react";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { PublicIconField } from "../components/public/PublicUi";

type Form = { email: string };

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Form>();

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await api.post("/api/auth/forgot-password", { email: values.email.trim() });
      setSent(true);
    } catch (e) {
      if (axios.isAxiosError(e)) {
        setError(e.response?.data?.error?.message ?? t("errors.requestFailed"));
      } else {
        setError(t("errors.requestFailed"));
      }
    }
  });

  const email = register("email", { required: true });

  return (
    <AuthScreenShell title={t("auth.forgotPasswordTitle")} hint={t("auth.forgotPasswordHint")}>
      {sent ? (
        <p className="portal-alert portal-alert--success">{t("auth.forgotPasswordSent")}</p>
      ) : (
        <form className="portal-auth-form" onSubmit={onSubmit} noValidate>
          <PublicIconField
            id="forgot-email"
            type="email"
            icon={Mail}
            label={t("auth.email")}
            placeholder={t("auth.emailPlaceholder")}
            name={email.name}
            ref={email.ref}
            onBlur={email.onBlur}
            onChange={email.onChange}
          />
          {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}
          <button type="submit" className="portal-auth-submit" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? t("auth.sending") : t("auth.sendResetLink")}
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
