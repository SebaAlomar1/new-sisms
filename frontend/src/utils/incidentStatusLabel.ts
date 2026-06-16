import type { TFunction } from "i18next";
import { INCIDENT_STATUS_FILTER_OPTIONS } from "./incidentStatusFilters";

const STATUS_I18N_KEY: Record<string, string> = Object.fromEntries(
  INCIDENT_STATUS_FILTER_OPTIONS.map((opt) => [opt.value, opt.key])
);

/** Localized incident status label (all 16 statuses). */
export function incidentStatusLabel(t: TFunction, status: string): string {
  const key = STATUS_I18N_KEY[status];
  return key ? t(key) : status.replaceAll("_", " ");
}
