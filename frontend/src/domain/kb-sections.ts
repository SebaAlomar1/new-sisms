import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BookOpen,
  HelpCircle,
  Settings,
  Wrench,
} from "lucide-react";

export type KbSectionId = "common" | "procedures" | "technical" | "guides" | "faq";

export type KbSectionDef = {
  id: KbSectionId;
  icon: LucideIcon;
  labelKey: string;
  descKey: string;
};

export const KB_SECTIONS: KbSectionDef[] = [
  { id: "common", icon: AlertTriangle, labelKey: "kb.sectionCommon", descKey: "kb.sectionCommonDesc" },
  { id: "procedures", icon: Settings, labelKey: "kb.sectionProcedures", descKey: "kb.sectionProceduresDesc" },
  { id: "technical", icon: Wrench, labelKey: "kb.sectionTechnical", descKey: "kb.sectionTechnicalDesc" },
  { id: "guides", icon: BookOpen, labelKey: "kb.sectionGuides", descKey: "kb.sectionGuidesDesc" },
  { id: "faq", icon: HelpCircle, labelKey: "kb.sectionFaq", descKey: "kb.sectionFaqDesc" },
];

/** Maps department category names (seed) to knowledge-center sections. */
const SECTION_CATEGORY_HINTS: Record<KbSectionId, string[]> = {
  common: ["مياه", "كهرباء", "حرائق", "طرق", "طقس", "كوارث"],
  procedures: ["صحة", "إسعاف", "أمن", "سلامة", "خدمات"],
  technical: ["اتصالات", "بيئة", "تلوث"],
  guides: ["طرق", "مواصلات", "خدمات عامة"],
  faq: ["نفايات", "فقدان", "انبعاث", "تجمع", "رائحة"],
};

export function categoryMatchesSection(categoryName: string, section: KbSectionId): boolean {
  const hints = SECTION_CATEGORY_HINTS[section];
  return hints.some((hint) => categoryName.includes(hint));
}

export function excerptContent(content: string, max = 140): string {
  const flat = content.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max).trim()}…`;
}
