import type { TFunction } from "i18next";
import type { IncidentDetailResponse } from "../api/hooks/useIncidents";

export type ActivityHighlight = {
  at: string;
  label: string;
};

const CLOSE_STATUSES = new Set([
  "CLOSED",
  "RESOLVED",
  "COMPLETED",
  "CLOSED_WITHOUT_SOLUTION",
]);

const START_STATUSES = new Set(["IN_PROGRESS", "IN_EXECUTION"]);

function toIso(at: string | Date): string {
  return typeof at === "string" ? at : new Date(at).toISOString();
}

/**
 * Map raw timeline + AI analysis into a short list of human-readable milestones.
 * Comments and technical noise are dropped; at most `limit` recent highlights are kept.
 */
export function buildActivityHighlights(
  detail: IncidentDetailResponse,
  t: TFunction,
  limit = 5
): ActivityHighlight[] {
  const highlights: ActivityHighlight[] = [];
  const seen = new Set<string>();

  const push = (at: string, label: string, key: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    highlights.push({ at, label });
  };

  const inc = detail.incident as {
    createdAt?: string;
    aiAnalysis?: { predictedCategory?: { name?: string } | null } | null;
  };

  const createdAt = inc.createdAt ? toIso(inc.createdAt) : null;
  if (createdAt) {
    push(createdAt, t("incidentDetail.activityCreated"), "created");
  }

  if (inc.aiAnalysis?.predictedCategory?.name && createdAt) {
    push(createdAt, t("incidentDetail.activityAiClassified"), "ai");
  }

  for (const item of detail.timeline) {
    const at = toIso(item.at as string);
    if (item.type !== "AUDIT") continue;

    const action = String(item.payload.action ?? "");
    const newValue = item.payload.newValue != null ? String(item.payload.newValue) : "";

    if (action === "INCIDENT_CREATED") {
      push(at, t("incidentDetail.activityCreated"), "created");
      continue;
    }
    if (action === "APPROVED_AND_FORWARDED") {
      push(at, t("incidentDetail.activityForwarded"), "forwarded");
      continue;
    }
    if (action === "STATUS_CHANGE") {
      if (START_STATUSES.has(newValue)) {
        push(at, t("incidentDetail.activityStarted"), "started");
      } else if (CLOSE_STATUSES.has(newValue)) {
        push(at, t("incidentDetail.activityClosed"), "closed");
      } else if (newValue === "CANCELLED_BY_CITIZEN") {
        push(at, t("incidentDetail.activityCancelled"), "cancelled");
      }
    }
  }

  highlights.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  if (highlights.length <= limit) return highlights;
  return highlights.slice(-limit);
}
