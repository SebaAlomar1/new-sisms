import { lazy, Suspense, type ComponentProps } from "react";
import { ChartSkeletonGrid } from "../ui/Skeleton";

const LazyDashboardCharts = lazy(() =>
  import("./DashboardCharts").then((m) => ({ default: m.DashboardCharts }))
);

export type { DashboardChartsProps } from "./DashboardCharts";
export { ChartPanel } from "./ChartPanel";
export type { ChartPanelProps } from "./ChartPanel";
export { DepartmentPerformanceChart } from "./DepartmentPerformanceChart";
export { TechnicianWorkloadChart } from "./TechnicianWorkloadChart";
export { useChartTheme, CHART_LAYOUT, CHART_SERIES } from "./chartTheme";
export { INCIDENT_STATUS_COLORS, colorForStatus } from "./statusColors";

export function DashboardCharts(props: ComponentProps<typeof LazyDashboardCharts>) {
  return (
    <Suspense fallback={<ChartSkeletonGrid />}>
      <LazyDashboardCharts {...props} />
    </Suspense>
  );
}
