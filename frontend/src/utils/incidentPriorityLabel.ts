import type { TFunction } from "i18next";

export function incidentPriorityLabel(t: TFunction, priority: string): string {
  switch (priority) {
    case "HIGH":
      return t("incidents.priorityHigh");
    case "LOW":
      return t("incidents.priorityLow");
    case "MEDIUM":
      return t("incidents.priorityMedium");
    default:
      return priority;
  }
}
