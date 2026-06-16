import { incidentStatusColors, palette } from "../../theme/colors";

export const INCIDENT_STATUS_COLORS = incidentStatusColors;

export function colorForStatus(status: string): string {
  return INCIDENT_STATUS_COLORS[status] ?? palette.light.textMuted;
}
