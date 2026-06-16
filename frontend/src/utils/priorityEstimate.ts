import type { TFunction } from "i18next";

type PolicyDays = {
  highPriorityDays: number;
  mediumPriorityDays: number;
  lowPriorityDays: number;
};

const FALLBACK_DAYS: Record<string, number> = {
  HIGH: 2,
  MEDIUM: 3,
  LOW: 7,
};

function daysForPriority(policy: PolicyDays, priority: string): number {
  switch (priority) {
    case "HIGH":
      return policy.highPriorityDays;
    case "MEDIUM":
      return policy.mediumPriorityDays;
    case "LOW":
      return policy.lowPriorityDays;
    default:
      return policy.mediumPriorityDays;
  }
}

export function priorityResponseEstimate(
  priority: string,
  t: TFunction,
  policy?: PolicyDays | null
): string {
  const normalized = priority.toUpperCase();
  const days = policy ? daysForPriority(policy, normalized) : (FALLBACK_DAYS[normalized] ?? 3);

  if (normalized === "LOW" && days === 7) {
    return t("incidentDetail.priorityEstimateLow");
  }
  if (normalized === "HIGH") {
    return t("incidentDetail.priorityEstimateHigh", { days });
  }
  if (normalized === "MEDIUM") {
    return t("incidentDetail.priorityEstimateMedium", { days });
  }
  return t("incidentDetail.priorityEstimateLowDays", { days });
}
