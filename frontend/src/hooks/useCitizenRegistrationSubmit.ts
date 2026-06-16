import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../api/axios";
import { type CityRow } from "../api/hooks/useCities";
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
import { isCityNotListed } from "../constants/city";
import {
  existingCityNoticeText,
  findCityById,
  findExistingCityFromFormInput,
} from "../utils/existingCityConfirm";

export type CitizenRegisterForm = {
  fullName: string;
  email: string;
  password: string;
  cityId: string;
  requestedCityName: string;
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

export function useCitizenRegistrationSubmit(t: TFunction, language: string) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [cityValidationActive, setCityValidationActive] = useState(false);
  const [existingCityNotice, setExistingCityNotice] = useState<string | null>(null);
  const existingCityConfirmPendingRef = useRef(false);
  const postAuthUserRef = useRef<AuthUser | null>(null);

  const form = useForm<CitizenRegisterForm>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      cityId: "",
      requestedCityName: "",
    },
  });

  const { register, handleSubmit, formState, watch, setValue, getValues, trigger } = form;

  useEffect(() => {
    dispatch(clearSelectedCity());
  }, [dispatch]);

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
      setExistingCityNotice(existingCityNoticeText(matched, language, t));
      existingCityConfirmPendingRef.current = true;
    },
    [language, setValue, t]
  );

  const processRegister = handleSubmit(async (values) => {
    setError(null);
    setCityValidationActive(false);
    if (isCityNotListed(values.cityId) && !values.requestedCityName?.trim()) {
      setError(t("city.requestedCityRequired"));
      return;
    }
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
          navigate(resolvePostLoginPath(user), { replace: true });
          return;
        }
      }

      const matched = await findExistingCityFromFormInput(
        qc,
        values.cityId,
        values.requestedCityName
      );

      if (matched) {
        promptExistingCityConfirm(matched);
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
            return;
          }
          throw e;
        }
      }

      const { data } = await api.post<{ user: AuthUser }>("/api/auth/register/citizen", {
        fullName: values.fullName,
        email: values.email.trim(),
        password: values.password,
        ...(isCityNotListed(values.cityId) ? {} : { cityId: Number(values.cityId) }),
      });

      const cityResult = await applyCityAfterAuth(values.cityId, values.requestedCityName);
      if (cityResult.pending) {
        flushSync(() => {
          dispatch(setCredentials({ user: data.user }));
        });
        void qc.invalidateQueries({ queryKey: ["myCityRequestStatus"] });
        navigate("/login", { replace: true });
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

  const requestedCityReg = register("requestedCityName", {
    validate: (value, formValues) => {
      if (isCityNotListed(formValues.cityId) && !value?.trim()) {
        return t("city.requestedCityRequired");
      }
      return true;
    },
  });

  return {
    register,
    formState,
    watch,
    setValue,
    error,
    cityValidationActive,
    existingCityNotice,
    onSubmit,
    clearExistingCityConfirm,
    requestedCityReg,
    dispatch,
    onCityChange: (v: string) => {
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
    },
  };
}
