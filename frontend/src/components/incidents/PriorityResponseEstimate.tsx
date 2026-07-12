import { useTranslation } from "react-i18next";
import { useSlaCityStats, useSlaPolicy } from "../../api/hooks/useSlaPolicy";
import { SlaDynamicCard } from "./SlaDynamicCard";
import { priorityResponseEstimate } from "../../utils/priorityEstimate";
import { alertBase, bodyText } from "../../theme/classes";

const estimateBox = `${alertBase} border-border/50 bg-bg-secondary/40 text-text-main`;

/**
 * Compact priority SLA hint using the same three-line SLA card when stats exist.
 */
export function PriorityResponseEstimate({
  priority,
  cityId,
}: {
  priority: string;
  cityId?: number | null;
}) {
  const { t } = useTranslation();
  const normalized = priority.toUpperCase();
  const stats = useSlaCityStats(cityId ?? null);
  const policyQuery = useSlaPolicy(cityId ?? null);

  const row = stats.data?.slidingWindowByPriority?.find((r) => r.priority === normalized);

  if (row) {
    return (
      <SlaDynamicCard
        metrics={{
          requiredDays: row.slaDays,
          currentSlaDays: row.expectedDays,
          sampleCount: row.sampleCount,
          windowSize: row.windowSize,
          performance: row.performance,
        }}
      />
    );
  }

  if (policyQuery.data) {
    const days =
      normalized === "HIGH"
        ? policyQuery.data.highPriorityDays
        : normalized === "LOW"
          ? policyQuery.data.lowPriorityDays
          : policyQuery.data.mediumPriorityDays;
    return (
      <SlaDynamicCard
        metrics={{
          requiredDays: days,
          currentSlaDays: null,
          sampleCount: 0,
          windowSize: 5,
          performance: null,
        }}
      />
    );
  }

  const message = priorityResponseEstimate(priority, t, policyQuery.data);
  return (
    <p className={`flex items-start gap-2 ${estimateBox}`} role="status">
      <span className={bodyText}>{message}</span>
    </p>
  );
}
