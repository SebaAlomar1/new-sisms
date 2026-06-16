import { useChartTheme } from "./chartTheme";

type Row = {
  color?: string;
  name?: string;
  value?: number | string;
  payload?: Record<string, unknown>;
};

export type ChartTooltipProps = {
  active?: boolean;
  payload?: readonly Row[];
  label?: string | number;
  title?: string;
  formatValue?: (value: number | string, row: Row) => string;
  formatName?: (name: string, row: Row) => string;
};

export function ChartTooltip({
  active,
  payload,
  label,
  title,
  formatValue,
  formatName,
}: ChartTooltipProps) {
  const theme = useChartTheme();
  if (!active || !payload?.length) return null;

  const rows = payload as Row[];

  return (
    <div style={theme.tooltip} className="min-w-[148px]">
      {(title ?? label) ? (
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
          {title ?? String(label ?? "")}
        </p>
      ) : null}
      <ul className="space-y-2">
        {rows.map((row, i) => {
          const name = formatName
            ? formatName(String(row.name ?? ""), row)
            : String(row.name ?? "");
          const raw = row.value ?? 0;
          const value = formatValue ? formatValue(raw, row) : String(raw);
          return (
            <li key={`${name}-${i}`} className="flex items-center justify-between gap-4">
              <span className="inline-flex min-w-0 items-center gap-2 text-sm text-text-secondary">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: String(row.color ?? paletteDot(row)) }}
                  aria-hidden
                />
                <span className="truncate">{name}</span>
              </span>
              <span className="shrink-0 text-lg font-bold tabular-nums text-text-main">{value}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function paletteDot(row: Row) {
  const p = row.payload as { fill?: string } | undefined;
  return p?.fill ?? "#1A4A73";
}
