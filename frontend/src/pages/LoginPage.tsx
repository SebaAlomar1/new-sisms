import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LockKeyhole, UserRound } from "lucide-react";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { CitySelectField } from "../components/city/CitySelectField";
import { PublicIconField } from "../components/public/PublicUi";
import { signOut } from "../api/authSession";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import { setSelectedCity, clearSelectedCity } from "../store/citySlice";
import type { AuthUser } from "../types/auth";
import {
  applyCityAfterAuth,
  assertCityInList,
  citySelectionErrorMessage,
  CitySelectionError,
  loadCitiesForMatch,
} from "../utils/cityAuth";
import { formatCityAuthError } from "../utils/formatCityAuthError";
import { resolvePostLoginPath } from "../utils/authPaths";
import { persistSessionCityToProfile } from "../api/sessionCity";

type Form = { loginIdentifier: string; password: string; cityId: string };

function formatLoginError(e: unknown, t: (key: string, options?: Record<string, unknown>) => string): string {
  const cityMsg = formatCityAuthError(e, t);
  if (cityMsg) return cityMsg;
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.network");
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    if (e.response?.status === 401) return t("auth.invalidCredentials");
    const bodyMsg = body?.error?.message;
    if (bodyMsg === "Email not verified") return t("auth.emailNotVerified");
    return bodyMsg ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const sessionUser = useAppSelector((s) => s.auth.user);
  const sessionStatus = useAppSelector((s) => s.auth.status);
  const [error, setError] = useState<string | null>(null);
  const [cityValidationActive, setCityValidationActive] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginInFlightRef = useRef(false);
  const { register, getValues, trigger, setValue, watch } = useForm<Form>({
    defaultValues: {
      loginIdentifier: "",
      password: "",
      cityId: "",
    },
  });

  /** Drop stale city from a previous browser session when the user is logged out. */
  useEffect(() => {
    if (sessionStatus !== "unauthenticated") return;
    dispatch(clearSelectedCity());
  }, [sessionStatus, dispatch]);

  const postLoginPath = useCallback(
    (authUser: AuthUser) => {
      const from = (location.state as { from?: string } | null)?.from;
      return resolvePostLoginPath(authUser, from);
    },
    [location.state]
  );

  const runLogin = useCallback(async () => {
    if (loginInFlightRef.current || isSubmitting) return;
    const values = getValues();
    if (!values.cityId?.trim()) {
      setCityValidationActive(true);
      void trigger(["loginIdentifier", "password"]);
      return;
    }
    setCityValidationActive(false);
    const valid = await trigger();
    if (!valid) return;

    loginInFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setCityValidationActive(false);
    setSuccessMessage(null);

    try {
      const values = getValues();
      const cities = await loadCitiesForMatch();
      try {
        assertCityInList(values.cityId, cities);
      } catch (e) {
        if (e instanceof CitySelectionError) {
          setError(citySelectionErrorMessage(e.issue, t));
          setValue("cityId", "");
          dispatch(clearSelectedCity());
          loginInFlightRef.current = false;
          setIsSubmitting(false);
          return;
        }
        throw e;
      }

      const pickedCityId = Number(values.cityId);
      const { data } = await api.post<{ user: AuthUser }>(
        "/api/auth/login",
        {
          email: values.loginIdentifier.trim(),
          password: values.password,
          cityId: pickedCityId,
        },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      );

      const sessionCityId = await applyCityAfterAuth(values.cityId);

      flushSync(() => {
        dispatch(setSelectedCity(sessionCityId));
      });
      try {
        await persistSessionCityToProfile(sessionCityId);
      } catch {
        /* non-blocking */
      }
      flushSync(() => {
        dispatch(setCredentials({ user: data.user }));
      });
      setSuccessMessage(t("auth.loginSuccess"));
      const target = postLoginPath(data.user);
      window.setTimeout(() => {
        navigate(target, { replace: true });
        loginInFlightRef.current = false;
        setIsSubmitting(false);
      }, 400);
    } catch (e) {
      setError(formatLoginError(e, t));
      loginInFlightRef.current = false;
      setIsSubmitting(false);
    }
  }, [dispatch, getValues, isSubmitting, navigate, postLoginPath, setValue, t, trigger]);

  const emailReg = register("loginIdentifier", { required: true });
  const passwordReg = register("password", { required: true });
  register("cityId");
  const cityId = watch("cityId") ?? "";

  return (
    <AuthScreenShell ariaBusy={isSubmitting} title={t("auth.loginTitle")} variant="login">
      {sessionStatus === "authenticated" && sessionUser ? (
        <div className="portal-alert portal-alert--warning">
          <p>
            {t("auth.currentSession", {
              email: sessionUser.email,
              role: t(`admin.usersRole_${sessionUser.role}`),
            })}
          </p>
          <button
            type="button"
            className="portal-alert__action"
            onClick={() => void signOut(dispatch)}
          >
            {t("auth.logoutToSwitch")}
          </button>
        </div>
      ) : null}

      <div
        role="form"
        aria-label={t("auth.loginTitle")}
        className="portal-auth-form"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void runLogin();
          }
        }}
      >
        <PublicIconField
          id="login-identifier"
          type="text"
          inputMode="email"
          autoComplete="username"
          icon={UserRound}
          label={t("auth.email")}
          placeholder={t("auth.emailPlaceholder")}
          name={emailReg.name}
          ref={emailReg.ref}
          onBlur={emailReg.onBlur}
          onChange={emailReg.onChange}
        />
        <PublicIconField
          id="password"
          type="password"
          autoComplete="current-password"
          icon={LockKeyhole}
          label={t("auth.password")}
          placeholder={t("auth.passwordPlaceholder")}
          name={passwordReg.name}
          ref={passwordReg.ref}
          onBlur={passwordReg.onBlur}
          onChange={passwordReg.onChange}
        />

        <CitySelectField
          id="login-city"
          hint={t("city.loginHint")}
          cityId={cityId}
          showValidation={cityValidationActive}
          onCityChange={(v) => {
            setValue("cityId", v, { shouldValidate: true, shouldDirty: true });
            if (v.trim()) {
              const id = Number(v);
              if (Number.isFinite(id) && id > 0) {
                dispatch(setSelectedCity(id));
              }
              setCityValidationActive(false);
            } else {
              dispatch(clearSelectedCity());
            }
          }}
        />

        {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}
        {successMessage ? <p className="portal-alert portal-alert--success">{successMessage}</p> : null}

        <button type="button" className="portal-auth-submit" disabled={isSubmitting} onClick={() => void runLogin()}>
          {isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
        </button>
      </div>

      <p className="portal-auth-footer">
        {t("auth.needAccount")}{" "}
        <Link className="portal-auth-link" to="/register">
          {t("auth.createAccountLink")}
        </Link>
        {" · "}
        <Link className="portal-auth-link" to="/forgot-password">
          {t("auth.forgotPasswordLink")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
