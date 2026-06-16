/** Format a duration in days for display (e.g. "4 days" / "4 أيام"). */
export function formatDurationDays(days: number | null, t: (key: string, opts?: Record<string, unknown>) => string): string {
  if (days == null) return "—";
  const rounded = Math.round(days * 10) / 10;
  const value = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return t("adminSla.daysValue", { value, count: rounded });
}
