/** JS-accessible palette (charts, programmatic use). Matches tokens.css. */

export const palette = {
  primary: "#154068",
  primaryHover: "#1D5A94",
  onPrimary: "#FFFFFF",
  secondary: "#2D74B8",
  accent: "#85BCE8",
  success: "#0D7A47",
  warning: "#B45309",
  error: "#C62828",
  brand: {
    dark: "#071525",
    secondary: "#0E2842",
    border: "#CBD5E1",
    interactive: "#1D5A94",
    helper: "#85BCE8",
    accent: "#4D96D4",
    light: "#F0F7FD",
    teal: "#1A7A72",
    gold: "#B8860B",
  },
  dark: {
    bgMain: "#0B1220",
    bgSecondary: "#111827",
    surface: "#162032",
    border: "rgba(148, 163, 184, 0.12)",
    textMain: "#F1F5F9",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
  },
  light: {
    bgMain: "#F8FAFC",
    bgSecondary: "#F1F5F9",
    surface: "#FFFFFF",
    border: "#E2E8F0",
    textMain: "#0F172A",
    textSecondary: "#334155",
    textMuted: "#64748B",
  },
} as const;

export const incidentStatusColors: Record<string, string> = {
  NEW: palette.brand.interactive,
  IN_PROGRESS: palette.secondary,
  NEEDS_INFO: palette.warning,
  RESOLVED: palette.success,
  CLOSED: palette.light.textMuted,
  PENDING_ROUTING: "#3D6A9E",
  WAITING_PARTS: palette.warning,
  WAITING_OTHER_ENTITY: palette.light.textSecondary,
  TRANSFERRED_TO_OTHER_DEPT: palette.brand.teal,
  PARTIALLY_PROCESSED: "#7A6510",
  CANCELLED_BY_CITIZEN: palette.light.textMuted,
  UNPROCESSABLE: palette.error,
  IN_EXECUTION: palette.brand.interactive,
  COMPLETED: palette.success,
  DELAYED: "#C2410C",
  CLOSED_WITHOUT_SOLUTION: palette.light.textMuted,
};

/** Chart series palette — ordered for dashboards */
export const chartSeriesColors = [
  palette.brand.interactive,
  palette.secondary,
  palette.brand.accent,
  palette.brand.teal,
  palette.success,
  palette.warning,
  palette.brand.gold,
] as const;
