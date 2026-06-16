import { X } from "lucide-react";
import type { ReactNode } from "react";

export function ChartInsight({
  title,
  value,
  detail,
  icon,
  onClear,
}: {
  title: string;
  value: string;
  detail: string;
  icon?: ReactNode;
  onClear?: () => void;
}) {
  return (
    <div
      className="mt-3 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-3"
      role="status"
      aria-live="polite"
    >
      {icon ? <span className="mt-0.5 shrink-0 text-primary">{icon}</span> : null}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-text-muted">{title}</p>
        <p className="mt-0.5 text-xl font-bold tabular-nums text-text-main">{value}</p>
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">{detail}</p>
      </div>
      {onClear ? (
        <button
          type="button"
          className="shrink-0 rounded-lg p-1 text-text-muted hover:bg-bg-secondary hover:text-text-main"
          onClick={onClear}
          aria-label={title}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
