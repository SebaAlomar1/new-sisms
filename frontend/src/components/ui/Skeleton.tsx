import type { ReactNode } from "react";

type SkeletonProps = {
  className?: string;
  /** Prevent layout shift by fixing block dimensions via className (e.g. h-4 w-32). */
  "aria-hidden"?: boolean;
};

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div className={`skeleton ${className}`.trim()} aria-hidden />;
}

/** KPI / stat card — matches StatCard footprint (h-[7.5rem]). */
export function StatCardSkeleton() {
  return (
    <div className="stat-card flex h-[7.5rem] flex-col justify-between rounded-2xl border border-border/80 p-5">
      <Skeleton className="h-3 w-24 rounded-md" />
      <Skeleton className="h-9 w-20 rounded-lg" />
    </div>
  );
}

export function StatCardSkeletonGrid({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Chart block — matches DashboardCharts card height. */
export function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-border/80 bg-surface/95 p-5 shadow-card sm:p-6">
      <Skeleton className="mb-4 h-4 w-40 rounded-md" />
      <Skeleton className="h-[260px] w-full rounded-xl" />
    </div>
  );
}

export function ChartSkeletonGrid() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartSkeleton />
      <ChartSkeleton />
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 4,
  premium = false,
}: {
  rows?: number;
  columns?: number;
  premium?: boolean;
}) {
  const shell = premium ? "incidents-table-shell" : "overflow-hidden rounded-2xl border border-border/80 bg-surface/95 shadow-card";
  const headBg = premium ? "bg-[color:var(--table-head-bg)]" : "bg-bg-secondary/40";
  return (
    <div className={shell}>
      <div className={`border-b border-border/80 px-5 py-3.5 ${headBg}`}>
        <div className="flex justify-center gap-4">
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className="h-3.5 flex-1 max-w-[7rem] rounded-md" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-border/60">
        {Array.from({ length: rows }, (_, r) => (
          <div
            key={r}
            className={`flex items-center justify-center gap-4 px-5 py-4 ${premium && r % 2 === 1 ? "bg-[color:var(--table-row-alt)]" : ""}`}
          >
            {Array.from({ length: columns }, (_, c) => (
              <Skeleton key={c} className={`h-4 rounded-md ${c === 0 ? "w-24" : "flex-1 max-w-[5.5rem]"}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-5 rounded-2xl border border-border/80 bg-surface/95 p-5 shadow-card sm:p-6">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ))}
      <Skeleton className="mt-2 h-10 w-36 rounded-xl" />
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-56 max-w-full rounded-lg" />
      <Skeleton className="h-4 w-96 max-w-full rounded-md" />
    </div>
  );
}

export function SkeletonWrap({
  loading,
  skeleton,
  children,
  minHeight,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  /** Reserve vertical space while loading (e.g. min-h-[28rem]). */
  minHeight?: string;
}) {
  if (loading) {
    return (
      <div className={minHeight} style={minHeight ? { minHeight } : undefined}>
        {skeleton}
      </div>
    );
  }
  return <>{children}</>;
}
