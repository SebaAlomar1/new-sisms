import { useEffect, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { useNavigate } from "react-router-dom";
import { api } from "../api/axios";
import { useAppDispatch } from "./useAppSelector";
import { setCredentials } from "../store/authSlice";
import { setSelectedCity, clearSelectedCity } from "../store/citySlice";
import type { AuthUser } from "../types/auth";
import { persistSessionCityToProfile } from "../api/sessionCity";
import {
  applyCityAfterAuth,
  assertCityInList,
  citySelectionErrorMessage,
  CitySelectionError,
  loadCitiesForMatch,
} from "../utils/cityAuth";
import { formatCityAuthError } from "../utils/formatCityAuthError";
import { resolvePostLoginPath } from "../utils/authPaths";

export type CitizenRegisterForm = {
  fullName: string;
  email: string;
  password: string;
  cityId: string;
};

function formatRegisterError(e: unknown, t: TFunction): string {
  const cityMsg = formatCityAuthError(e, t);
  if (cityMsg) return cityMsg;
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.networkShort");
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    if (body?.error?.message === "Email already registered") return t("auth.emailAlreadyRegistered");
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

export function useCitizenRegistrationSubmit(t: TFunction, _language: string) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const [cityValidationActive, setCityValidationActive] = useState(false);

  const form = useForm<CitizenRegisterForm>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      cityId: "",
    },
  });

  const { register, handleSubmit, formState, watch, setValue, getValues, trigger } = form;

  useEffect(() => {
    dispatch(clearSelectedCity());
  }, [dispatch]);

  const processRegister = handleSubmit(async (values) => {
    setError(null);
    setCityValidationActive(false);
    try {
      const cities = await loadCitiesForMatch();
      try {
        assertCityInList(values.cityId, cities);
      } catch (e) {
        if (e instanceof CitySelectionError) {
          setError(citySelectionErrorMessage(e.issue, t));
          setValue("cityId", "");
          dispatch(clearSelectedCity());
          return;
        }
        throw e;
      }

      const { data } = await api.post<{ user: AuthUser }>("/api/auth/register/citizen", {
        fullName: values.fullName,
        email: values.email.trim(),
        password: values.password,
        cityId: Number(values.cityId),
      });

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
      navigate(resolvePostLoginPath(data.user), { replace: true });
    } catch (e) {
      setError(formatRegisterError(e, t));
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = getValues();
    if (!values.cityId?.trim()) {
      setCityValidationActive(true);
      void trigger(["fullName", "email", "password"]);
      return;
    }
    setCityValidationActive(false);
    void processRegister(event);
  };

  return {
    register,
    formState,
    watch,
    setValue,
    error,
    cityValidationActive,
    onSubmit,
    dispatch,
    onCityChange: (v: string) => {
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
    },
  };
}
