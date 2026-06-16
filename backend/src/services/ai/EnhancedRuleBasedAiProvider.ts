import type { IncidentPriority } from "@prisma/client";
import {
  FALLBACK_CATEGORY_NAME,
  findHintsByName,
} from "../../domain/categories.js";
import type {
  AiClassificationInput,
  AiClassificationResult,
  AiContext,
  IAiProvider,
} from "./IAiProvider.js";

/**
 * Lightweight rule-based classifier scoped to the public-emergency domain.
 *
 * Strategy:
 *  - Tokenize the report text once (lowercased, original + diacritic-stripped).
 *  - For every category in the provided context, look up Arabic + English
 *    hints from `domain/categories.ts` and count matches. The category with
 *    the highest score wins.
 *  - If no hints match anything, fall back to a public-services bucket
 *    (or the first category in the list as a last resort) so we never
 *    silently default to a stale IT category like "Network".
 *  - Priority is inferred independently from urgency cues in both languages.
 */
export class EnhancedRuleBasedAiProvider implements IAiProvider {
  async classify(
    input: AiClassificationInput,
    context: AiContext
  ): Promise<AiClassificationResult> {
    const normalized = normalizeArabic(`${input.title} ${input.description}`);

    let bestCategoryId = pickFallbackCategoryId(context.categories);
    let bestScore = 0;

    for (const category of context.categories) {
      const hints = findHintsByName(category.name);
      if (!hints) continue;
      const score = countHintMatches(normalized, hints);
      if (score > bestScore) {
        bestScore = score;
        bestCategoryId = category.id;
      }
    }

    const confidence =
      bestScore === 0 ? 0.5 : Math.min(0.95, 0.6 + bestScore * 0.08);

    return {
      predictedCategoryId: bestCategoryId,
      confidenceScore: confidence,
      isDuplicateOf: context.duplicateCandidateId,
      suggestedKbId: context.suggestedKbId,
      suggestedPriority: inferPriority(normalized),
    };
  }
}

const HIGH_PRIORITY_HINTS = [
  // English
  "urgent",
  "critical",
  "emergency",
  "outage",
  "fire",
  "bleeding",
  "explosion",
  "danger",
  "ambulance",
  "flood",
  "earthquake",
  "collapse",
  "gas leak",
  // Arabic
  "عاجل",
  "طارئ",
  "طارئة",
  "خطر",
  "خطير",
  "حريق",
  "نزيف",
  "انفجار",
  "كارثة",
  "إسعاف",
  "اسعاف",
  "انهيار",
  "تسرب غاز",
  "فيضان",
  "زلزال",
];

const LOW_PRIORITY_HINTS = [
  "minor",
  "low priority",
  "cosmetic",
  "when you have time",
  "nice to have",
  "بسيط",
  "طفيف",
  "غير عاجل",
  "لاحقا",
  "لاحقًا",
];

function inferPriority(text: string): IncidentPriority {
  if (HIGH_PRIORITY_HINTS.some((h) => text.includes(h.toLowerCase()))) {
    return "HIGH";
  }
  if (LOW_PRIORITY_HINTS.some((h) => text.includes(h.toLowerCase()))) {
    return "LOW";
  }
  return "MEDIUM";
}

function countHintMatches(
  text: string,
  hints: { ar: string[]; en: string[] }
): number {
  let count = 0;
  for (const h of hints.ar) {
    if (text.includes(h.toLowerCase())) count += 1;
  }
  for (const h of hints.en) {
    if (text.includes(h.toLowerCase())) count += 1;
  }
  return count;
}

function pickFallbackCategoryId(
  categories: { id: number; name: string }[]
): number {
  const publicServices = categories.find(
    (c) => c.name.toLowerCase() === FALLBACK_CATEGORY_NAME.toLowerCase()
  );
  if (publicServices) return publicServices.id;
  return categories[0]?.id ?? 1;
}

/**
 * Lower-case the input and strip Arabic diacritics + tatweel so keyword
 * matching is robust against differently typed Arabic strings (e.g. "كهرباءَ"
 * vs "كهرباء").
 */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "");
}
