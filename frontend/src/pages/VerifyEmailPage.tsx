import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";

export function VerifyEmailPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    void (async () => {
      try {
        const { data } = await api.post<{ ok: boolean; email?: string }>("/api/auth/verify-email", {
          token,
        });
        setEmail(data.email ?? null);
        setStatus("ok");
      } catch (e) {
        if (axios.isAxiosError(e)) {
          console.warn(e.response?.data);
        }
        setStatus("error");
      }
    })();
  }, [token]);

  return (
    <AuthScreenShell title={t("auth.verifyEmailTitle")} hint={t("auth.verifyEmailHint")}>
      {status === "loading" ? (
        <p className="text-sm text-text-muted">{t("auth.verifyEmailLoading")}</p>
      ) : null}
      {status === "ok" ? (
        <p className="portal-alert portal-alert--success">
          {t("auth.verifyEmailSuccess", { email: email ?? "" })}
        </p>
      ) : null}
      {status === "error" ? (
        <p className="portal-alert portal-alert--error">{t("auth.verifyEmailFailed")}</p>
      ) : null}
      <p className="portal-auth-footer">
        <Link className="portal-auth-link" to="/login">
          {t("auth.backToSignIn")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
