import { palette } from "../../theme/colors";
import { CHART_GRADIENT_IDS } from "./chartTheme";

function GradPair({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={from} stopOpacity={1} />
      <stop offset="100%" stopColor={to} stopOpacity={0.72} />
    </linearGradient>
  );
}

function GradPairH({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={from} stopOpacity={0.9} />
      <stop offset="100%" stopColor={to} stopOpacity={1} />
    </linearGradient>
  );
}

export function ChartGradientDefs() {
  return (
    <defs>
      <filter id="sisms-chart-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.12" />
      </filter>
      <GradPair id={CHART_GRADIENT_IDS.primary} from={palette.primary} to={palette.brand.interactive} />
      <GradPair id={CHART_GRADIENT_IDS.accent} from={palette.brand.accent} to={palette.secondary} />
      <GradPair id={CHART_GRADIENT_IDS.success} from={palette.success} to="#0D9668" />
      <GradPair id={CHART_GRADIENT_IDS.reported} from={palette.brand.accent} to="#7AAED4" />
      <GradPair id={CHART_GRADIENT_IDS.resolved} from={palette.primary} to={palette.brand.interactive} />
      <GradPairH id="sisms-grad-bar-h" from={palette.primary} to={palette.brand.interactive} />
      <GradPairH id="sisms-grad-bar-h-success" from={palette.success} to="#0D9668" />
    </defs>
  );
}
