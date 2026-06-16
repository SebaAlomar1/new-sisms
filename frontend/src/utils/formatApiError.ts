import axios from "axios";
import type { TFunction } from "i18next";

export function formatApiError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
      return t("errors.networkShort");
    }
    const body = e.response?.data as { error?: { message?: string } } | undefined;
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}
