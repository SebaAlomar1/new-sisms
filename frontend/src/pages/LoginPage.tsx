import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, UserRound } from "lucide-react";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { CityRequestWaitingPanel } from "../components/city/CityRequestWaitingPanel";
import { CitySelectField } from "../components/city/CitySelectField";
import { PublicIconField } from "../components/public/PublicUi";
import { useMyCityRequestStatus } from "../api/hooks/useMyCityRequestStatus";
import { type CityRow } from "../api/hooks/useCities";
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
import { homePathForUser, resolvePostLoginPath } from "../utils/authPaths";
import { isCityNotListed } from "../constants/city";
import { persistSessionCityToProfile } from "../api/sessionCity";
import {
  existingCityNoticeText,
  findCityById,
  findExistingCityFromFormInput,
} from "../utils/existingCityConfirm";
import { useSocket } from "../socket/SocketProvider";

type Form = { loginIdentifier: string; password: string; cityId: string; requestedCityName: string };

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
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const qc = useQueryClient();
  const sessionUser = useAppSelector((s) => s.auth.user);
  const sessionStatus = useAppSelector((s) => s.auth.status);
  const [error, setError] = useState<string | null>(null);
  const [cityValidationActive, setCityValidationActive] = useState(false);
  const [existingCityNotice, setExistingCityNotice] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const rejectedNotice = (location.state as { cityRejected?: boolean } | null)?.cityRejected;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginInFlightRef = useRef(false);
  const existingCityConfirmPendingRef = useRef(false);
  const postAuthUserRef = useRef<AuthUser | null>(null);
  const { register, getValues, trigger, setValue, watch } = useForm<Form>({
    defaultValues: {
      loginIdentifier: "",
      password: "",
      cityId: "",
      requestedCityName: "",
    },
  });

  const isPendingCitizen =
    sessionStatus === "authenticated" && Boolean(sessionUser) && sessionUser!.role !== "ADMIN";

  const cityStatus = useMyCityRequestStatus({
    enabled: isPendingCitizen,
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ? 12_000 : false,
  });

  const showWaitingPanel = isPendingCitizen && cityStatus.data?.status === "pending";
  const showWaitingLoading = isPendingCitizen && cityStatus.isLoading && !cityStatus.data;

  const prevCityRequestStatusRef = useRef<string | null>(null);

  /** Drop stale city from a previous browser session when the user is logged out. */
  useEffect(() => {
    if (sessionStatus !== "unauthenticated") return;
    dispatch(clearSelectedCity());
  }, [sessionStatus, dispatch]);

  const { socket, connected } = useSocket();

  useEffect(() => {
    if (!isPendingCitizen || !socket || !connected) return;

    const refresh = () => void qc.invalidateQueries({ queryKey: ["myCityRequestStatus"] });

    socket.on("city-request:approved", refresh);
    socket.on("city-request:rejected", refresh);

    return () => {
      socket.off("city-request:approved", refresh);
      socket.off("city-request:rejected", refresh);
    };
  }, [isPendingCitizen, socket, connected, qc]);

  useEffect(() => {
    if (!sessionUser || !isPendingCitizen || cityStatus.isLoading || !cityStatus.data) return;

    const previous = prevCityRequestStatusRef.current;
    const current = cityStatus.data.status;
    prevCityRequestStatusRef.current = current;

    // Only act during the "waiting for new city approval" flow — not on old approved requests.
    const inWaitingFlow = previous === "pending" || showWaitingPanel || showWaitingLoading;

    if (current === "approved" && cityStatus.data.createdCityId && inWaitingFlow) {
      flushSync(() => {
        dispatch(setSelectedCity(cityStatus.data!.createdCityId!));
      });
      void persistSessionCityToProfile(cityStatus.data.createdCityId);
      void qc.invalidateQueries({ queryKey: ["cities"] });
      navigate(homePathForUser(sessionUser), { replace: true });
      return;
    }

    if (current === "rejected" && inWaitingFlow) {
      void signOut(dispatch);
      navigate("/login", { replace: true, state: { cityRejected: true } });
    }
  }, [
    cityStatus.data,
    cityStatus.isLoading,
    dispatch,
    navigate,
    qc,
    sessionUser,
    isPendingCitizen,
    showWaitingPanel,
    showWaitingLoading,
  ]);

  const postLoginPath = useCallback(
    (authUser: AuthUser) => {
      const from = (location.state as { from?: string } | null)?.from;
      return resolvePostLoginPath(authUser, from);
    },
    [location.state]
  );

  const clearExistingCityConfirm = useCallback(() => {
    existingCityConfirmPendingRef.current = false;
    postAuthUserRef.current = null;
    setExistingCityNotice(null);
  }, []);

  const promptExistingCityConfirm = useCallback(
    (matched: CityRow) => {
      setValue("cityId", String(matched.id), { shouldValidate: true, shouldDirty: true });
      setValue("requestedCityName", "");
      setCityValidationActive(false);
      setExistingCityNotice(existingCityNoticeText(matched, i18n.language, t));
      existingCityConfirmPendingRef.current = true;
    },
    [i18n.language, setValue, t]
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

    if (isCityNotListed(values.cityId) && !values.requestedCityName?.trim()) {
      setError(t("city.requestedCityRequired"));
      return;
    }

    loginInFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setCityValidationActive(false);
    setSuccessMessage(null);

    try {
      if (existingCityConfirmPendingRef.current) {
        existingCityConfirmPendingRef.current = false;
        setExistingCityNotice(null);

        if (postAuthUserRef.current) {
          const user = postAuthUserRef.current;
          postAuthUserRef.current = null;
          const sessionCityId = Number(getValues().cityId);
          flushSync(() => {
            dispatch(setSelectedCity(sessionCityId));
          });
          try {
            await persistSessionCityToProfile(sessionCityId);
          } catch {
            /* non-blocking */
          }
          flushSync(() => {
            dispatch(setCredentials({ user }));
          });
          setSuccessMessage(t("auth.loginSuccess"));
          const target = postLoginPath(user);
          window.setTimeout(() => {
            navigate(target, { replace: true });
            loginInFlightRef.current = false;
            setIsSubmitting(false);
          }, 400);
          return;
        }
      }

      const values = getValues();
      const matched = await findExistingCityFromFormInput(
        qc,
        values.cityId,
        values.requestedCityName
      );

      if (matched) {
        promptExistingCityConfirm(matched);
        loginInFlightRef.current = false;
        setIsSubmitting(false);
        return;
      }

      if (!isCityNotListed(values.cityId)) {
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
      }

      const loginPayload: { email: string; password: string; cityId?: number } = {
        email: values.loginIdentifier.trim(),
        password: values.password,
      };
      if (!isCityNotListed(values.cityId)) {
        const pickedCityId = Number(values.cityId);
        if (Number.isFinite(pickedCityId) && pickedCityId > 0) {
          loginPayload.cityId = pickedCityId;
        }
      }

      const { data } = await api.post<{ user: AuthUser }>(
        "/api/auth/login",
        loginPayload,
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      );

      const cityResult = await applyCityAfterAuth(values.cityId, values.requestedCityName);
      if (cityResult.pending) {
        flushSync(() => {
          dispatch(setCredentials({ user: data.user }));
        });
        void qc.invalidateQueries({ queryKey: ["myCityRequestStatus"] });
        navigate("/login", { replace: true });
        loginInFlightRef.current = false;
        setIsSubmitting(false);
        return;
      }

      if (cityResult.matchedExisting) {
        flushSync(() => {
          dispatch(setCredentials({ user: data.user }));
        });
        postAuthUserRef.current = data.user;
        const matchedCity =
          (await findCityById(qc, cityResult.sessionCityId)) ??
          ({ id: cityResult.sessionCityId, nameAr: "", nameEn: "", code: "", sortOrder: 0 } as CityRow);
        if (matchedCity.nameAr || matchedCity.nameEn) {
          promptExistingCityConfirm(matchedCity);
        } else {
          setValue("cityId", String(cityResult.sessionCityId));
          setExistingCityNotice(t("city.alreadyExistsSelected", { name: values.requestedCityName.trim() }));
          existingCityConfirmPendingRef.current = true;
        }
        loginInFlightRef.current = false;
        setIsSubmitting(false);
        return;
      }

      flushSync(() => {
        dispatch(setSelectedCity(cityResult.sessionCityId));
      });
      try {
        await persistSessionCityToProfile(cityResult.sessionCityId);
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
  }, [
    dispatch,
    getValues,
    isSubmitting,
    navigate,
    postLoginPath,
    promptExistingCityConfirm,
    qc,
    setValue,
    t,
    trigger,
  ]);

  const emailReg = register("loginIdentifier", { required: true });
  const passwordReg = register("password", { required: true });
  register("cityId");
  const requestedCityReg = register("requestedCityName", {
    validate: (value, formValues) => {
      if (isCityNotListed(formValues.cityId) && !value?.trim()) {
        return t("city.requestedCityRequired");
      }
      return true;
    },
  });
  const cityId = watch("cityId") ?? "";

  if (showWaitingLoading || showWaitingPanel) {
    return (
      <AuthScreenShell title={t("cityRequestWaiting.title")} variant="login">
        {showWaitingLoading ? (
          <p className="text-sm text-text-muted">{t("cityRequestWaiting.loading")}</p>
        ) : (
          <CityRequestWaitingPanel requestedCityName={cityStatus.data?.requestedCityName ?? ""} />
        )}
      </AuthScreenShell>
    );
  }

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
          existingCityNotice={existingCityNotice}
          onCityChange={(v) => {
            setValue("cityId", v, { shouldValidate: true, shouldDirty: true });
            if (v.trim() && !isCityNotListed(v)) {
              const id = Number(v);
              if (Number.isFinite(id) && id > 0) {
                dispatch(setSelectedCity(id));
              }
              setCityValidationActive(false);
            } else if (!v.trim()) {
              dispatch(clearSelectedCity());
            }
            clearExistingCityConfirm();
          }}
          requestedCityRegister={requestedCityReg}
        />

        {rejectedNotice ? (
          <p className="portal-alert portal-alert--error">{t("city.requestRejected")}</p>
        ) : null}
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
