import { AlertTriangle, ChevronDown, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { priorityHigh, priorityLow, priorityMedium, priorityUnknown } from "../../theme/classes";

type Priority = "LOW" | "MEDIUM" | "HIGH";

const iconMap: Record<Priority, { Icon: typeof Minus; cls: string; labelKey: string }> = {
  LOW: { labelKey: "incidents.priorityLow", Icon: ChevronDown, cls: priorityLow },
  MEDIUM: { labelKey: "incidents.priorityMedium", Icon: Minus, cls: priorityMedium },
  HIGH: { labelKey: "incidents.priorityHigh", Icon: AlertTriangle, cls: priorityHigh },
};

export function PriorityIcon({ priority }: { priority: string }) {
  const { t } = useTranslation();
  const p = iconMap[priority as Priority] ?? {
    labelKey: "",
    Icon: Minus,
    cls: priorityUnknown,
  };
  const Icon = p.Icon;
  const label = p.labelKey ? t(p.labelKey) : priority;
  return (
    <span className={`inline-flex items-center justify-center gap-1.5 text-[length:calc(var(--type-body-size)*1.15)] font-semibold ${p.cls}`} title={label}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden strokeWidth={2.5} />
      {label}
    </span>
  );
}
