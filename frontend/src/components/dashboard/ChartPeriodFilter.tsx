import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;

/** Years shown in the monthly incidents chart filter (ascending). */
export const CHART_YEAR_OPTIONS = [2025, 2026, 2027, 2028, 2029, 2030] as const;

export function defaultChartYear(): number {
  const y = new Date().getFullYear();
  if (y >= CHART_YEAR_OPTIONS[0]! && y <= CHART_YEAR_OPTIONS[CHART_YEAR_OPTIONS.length - 1]!) return y;
  if (y < CHART_YEAR_OPTIONS[0]!) return CHART_YEAR_OPTIONS[0]!;
  return CHART_YEAR_OPTIONS[CHART_YEAR_OPTIONS.length - 1]!;
}

export type MonthKey = (typeof MONTH_KEYS)[number];
export const ALL_MONTHS = "all" as const;
export type MonthFilter = typeof ALL_MONTHS | MonthKey;

const selectShell =
  "relative min-w-[9.5rem] rounded-xl bg-surface shadow-sm ring-1 ring-border/70 transition hover:ring-primary/25 focus-within:ring-2 focus-within:ring-primary/20";

const triggerBtn =
  "flex w-full cursor-pointer items-center rounded-xl border-0 bg-transparent py-2.5 pe-9 text-sm font-semibold text-text-main outline-none";

type DropdownOption = { value: string; label: string };

function ChartFilterDropdown({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  paddingStart = "ps-4",
  leadingIcon,
}: {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  paddingStart?: string;
  leadingIcon?: ReactNode;
}) {
  const reactId = useId();
  const listId = `chart-filter-${reactId.replace(/:/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? value;

  const updateMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuStyle({
      top: rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 168),
    });
  };

  useLayoutEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return;
    }
    updateMenuPosition();
  }, [open, value]);

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onScroll = (e: Event) => {
      const menu = document.getElementById(listId);
      if (menu?.contains(e.target as Node)) return;
      close();
    };

    window.addEventListener("resize", close);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, listId]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const menu = document.getElementById(listId);
      if (menu?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, listId]);

  return (
    <div ref={rootRef} className={`${selectShell} ${className}`.trim()}>
      {leadingIcon ? (
        <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-primary">
          {leadingIcon}
        </span>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        className={`${triggerBtn} ${paddingStart} text-start`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-label={ariaLabel}
      >
        <span className="truncate">{selectedLabel}</span>
      </button>
      <ChevronDown
        className={`pointer-events-none absolute end-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted transition-transform ${open ? "rotate-180" : ""}`}
        aria-hidden
      />

      {open && menuStyle
        ? createPortal(
            <ul
              id={listId}
              role="listbox"
              aria-label={ariaLabel}
              className="fixed z-[200] overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface py-1 shadow-[0_12px_32px_rgba(15,23,42,0.14)]"
              style={{
                top: menuStyle.top,
                left: menuStyle.left,
                width: menuStyle.width,
                maxHeight: `min(${options.length * 2.75 + 0.5}rem, calc(100dvh - ${menuStyle.top + 8}px))`,
              }}
            >
              {options.map((opt) => {
                const active = opt.value === value;
                return (
                  <li key={opt.value} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`flex w-full items-center px-3 py-2.5 text-start text-sm transition-colors hover:bg-primary/10 ${
                        active ? "bg-primary/10 font-semibold text-primary" : "font-medium text-text-main"
                      }`}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                    >
                      {opt.label}
                    </button>
                  </li>
                );
              })}
            </ul>,
            document.body
          )
        : null}
    </div>
  );
}

type ChartPeriodFilterProps = {
  year: number;
  month: MonthFilter;
  years: number[];
  onYearChange: (year: number) => void;
  onMonthChange: (month: MonthFilter) => void;
};

export function ChartPeriodFilter({
  year,
  month,
  years,
  onYearChange,
  onMonthChange,
}: ChartPeriodFilterProps) {
  const { t } = useTranslation();

  const yearOptions: DropdownOption[] = years.map((y) => ({
    value: String(y),
    label: String(y),
  }));

  const monthOptions: DropdownOption[] = [
    { value: ALL_MONTHS, label: t("dashboard.allMonths") },
    ...MONTH_KEYS.map((key) => ({ value: key, label: t(`dashboard.months.${key}`) })),
  ];

  return (
    <div
      className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-bg-secondary/60 p-1.5 shadow-sm"
      role="group"
      aria-label={t("dashboard.periodFilterLabel")}
    >
      <ChartFilterDropdown
        value={String(year)}
        options={yearOptions}
        onChange={(v) => onYearChange(Number(v))}
        ariaLabel={t("dashboard.selectYear")}
        paddingStart="ps-10"
        leadingIcon={<CalendarDays className="h-4 w-4" aria-hidden />}
      />

      <ChartFilterDropdown
        value={month}
        options={monthOptions}
        onChange={(v) => onMonthChange(v as MonthFilter)}
        ariaLabel={t("dashboard.selectMonth")}
        className="min-w-[10.5rem]"
      />
    </div>
  );
}

export { MONTH_KEYS };
