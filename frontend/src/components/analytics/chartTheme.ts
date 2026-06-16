import { useMemo, type CSSProperties } from "react";
import { useHtmlDarkClass } from "../../hooks/useHtmlDarkClass";
import { palette } from "../../theme/colors";

export const CHART_LAYOUT = {
  height: 300,
  heightSm: 280,
  margins: { top: 16, right: 20, left: 4, bottom: 28 },
  marginsBarH: { top: 12, right: 24, left: 4, bottom: 12 },
  lineWidth: 2.5,
  dotRadius: 4,
  activeDotRadius: 6,
  barRadius: 8,
  barRadiusH: 6,
  gridDash: "4 4",
  fontSize: { axis: 12, tooltipTitle: 11, tooltipValue: 18, tooltipLabel: 13 },
} as const;

export const CHART_SERIES = {
  reported: palette.brand.accent,
  resolved: palette.primary,
  assigned: palette.primary,
  closed: palette.success,
  trend: palette.primary,
  trendDot: palette.brand.interactive,
  slaLine: palette.success,
  slaArea: palette.success,
} as const;

export const CHART_GRADIENT_IDS = {
  primary: "sisms-grad-primary",
  accent: "sisms-grad-accent",
  success: "sisms-grad-success",
  reported: "sisms-grad-reported",
  resolved: "sisms-grad-resolved",
} as const;

export type ChartTheme = {
  isDark: boolean;
  tick: string;
  grid: string;
  surface: string;
  text: string;
  textMuted: string;
  tooltip: CSSProperties;
  axisTick: { fill: string; fontSize: number; fontWeight: number };
  cursorFill: string;
  shadowFilter: string;
};

export function useChartTheme(): ChartTheme {
  const isDark = useHtmlDarkClass();
  return useMemo(() => {
    const t = isDark ? palette.dark : palette.light;
    return {
      isDark,
      tick: t.textSecondary,
      grid: t.border,
      surface: t.surface,
      text: t.textMain,
      textMuted: t.textMuted,
      tooltip: {
        background: t.surface,
        border: `1px solid ${t.border}`,
        borderRadius: 12,
        boxShadow: isDark ? "0 12px 32px rgba(0,0,0,0.35)" : "0 10px 28px rgba(15,23,42,0.1)",
        padding: "12px 14px",
        fontFamily: "inherit",
      },
      axisTick: { fill: t.textSecondary, fontSize: CHART_LAYOUT.fontSize.axis, fontWeight: 500 },
      cursorFill: isDark ? "rgba(133,188,232,0.12)" : "rgba(21,64,104,0.08)",
      shadowFilter: "url(#sisms-chart-shadow)",
    };
  }, [isDark]);
}

export function departmentBarColor(index: number): string {
  const colors = [
    palette.primary,
    palette.brand.interactive,
    palette.secondary,
    palette.brand.accent,
    palette.brand.teal,
    palette.success,
    "#3D6A9E",
    palette.warning,
    palette.brand.gold,
    palette.light.textMuted,
  ];
  return colors[index % colors.length]!;
}
