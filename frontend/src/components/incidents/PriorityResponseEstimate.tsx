import { useTranslation } from "react-i18next";
import { Clock3 } from "lucide-react";
import { useSlaPolicy } from "../../api/hooks/useSlaPolicy";
import { priorityResponseEstimate } from "../../utils/priorityEstimate";
import { alertBase, bodyText } from "../../theme/classes";

const estimateBox = `${alertBase} border-primary/25 bg-primary-soft/35 text-text-main`;

export function PriorityResponseEstimate({
  priority,
  cityId,
}: {
  priority: string;
  cityId?: number | null;
}) {
  const { t } = useTranslation();
  const policyQuery = useSlaPolicy(cityId ?? null);
  const message = priorityResponseEstimate(priority, t, policyQuery.data);

  return (
    <p className={`flex items-start gap-2 ${estimateBox}`} role="status">
      <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span className={bodyText}>{message}</span>
    </p>
  );
}
