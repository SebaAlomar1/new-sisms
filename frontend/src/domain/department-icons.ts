import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CloudRain,
  Droplets,
  Flame,
  HeartPulse,
  Leaf,
  Route,
  Shield,
  Wifi,
  Zap,
} from "lucide-react";

const CODE_ICONS: Record<string, LucideIcon> = {
  WATER: Droplets,
  ELECTRICITY: Zap,
  HEALTH: HeartPulse,
  FIRE: Flame,
  ROADS: Route,
  TELECOM: Wifi,
  ENVIRONMENT: Leaf,
  SAFETY: Shield,
  DISASTER: CloudRain,
  PUBLIC_SERVICES: Building2,
};

export function departmentCodeIcon(code: string | null | undefined): LucideIcon {
  if (!code) return Building2;
  return CODE_ICONS[code.toUpperCase()] ?? Building2;
}
