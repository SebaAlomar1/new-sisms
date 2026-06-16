import type { ReactNode } from "react";
import { typeButton } from "../../theme/classes";

export type TabItem = {
  id: string;
  label: string;
  icon?: ReactNode;
};

export function Tabs({
  items,
  value,
  onChange,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="inline-flex rounded-xl border border-border bg-surface p-1 shadow-sm">
      {items.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${typeButton} transition ${
              active
                ? "bg-primary-soft text-primary ring-1 ring-primary/25"
                : "text-text-secondary hover:text-text-main"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
