import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CloudRain,
  Droplets,
  Flame,
  LayoutGrid,
  Leaf,
  Route,
  Shield,
  Wifi,
  Zap,
  HeartPulse,
} from "lucide-react";

type CategoryIconRule = { hints: string[]; icon: LucideIcon };

const CATEGORY_ICON_RULES: CategoryIconRule[] = [
  { hints: ["مياه"], icon: Droplets },
  { hints: ["كهرباء"], icon: Zap },
  { hints: ["صحة", "إسعاف"], icon: HeartPulse },
  { hints: ["حرائق", "حريق"], icon: Flame },
  { hints: ["طرق", "مواصلات"], icon: Route },
  { hints: ["اتصالات"], icon: Wifi },
  { hints: ["بيئة", "تلوث"], icon: Leaf },
  { hints: ["أمن", "سلامة"], icon: Shield },
  { hints: ["طقس", "كوارث"], icon: CloudRain },
  { hints: ["خدمات"], icon: Building2 },
];

export function resolveKbCategoryIcon(categoryName: string): LucideIcon {
  const normalized = categoryName.trim();
  for (const rule of CATEGORY_ICON_RULES) {
    if (rule.hints.some((hint) => normalized.includes(hint))) {
      return rule.icon;
    }
  }
  return Building2;
}

export function shortKbCategoryLabel(categoryName: string): string {
  return categoryName.replace(/^قسم\s+/u, "").trim() || categoryName;
}

export const KB_CATEGORY_ALL_ICON = LayoutGrid;
