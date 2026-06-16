import type { IncidentPriority } from "@prisma/client";
import type { AiClassificationInput, AiClassificationResult, AiContext, IAiProvider } from "./IAiProvider.js";

export class StubAiProvider implements IAiProvider {
  async classify(input: AiClassificationInput, context: AiContext): Promise<AiClassificationResult> {
    const text = `${input.title} ${input.description}`.toLowerCase();
    let predicted = context.categories[0]?.id ?? 1;
    let confidence = 0.55;
    for (const c of context.categories) {
      if (text.includes(c.name.toLowerCase())) {
        predicted = c.id;
        confidence = 0.82;
        break;
      }
    }
    let suggestedPriority: IncidentPriority = "MEDIUM";
    if (text.includes("urgent") || text.includes("critical") || text.includes("down")) {
      suggestedPriority = "HIGH";
    } else if (text.includes("minor") || text.includes("low priority")) {
      suggestedPriority = "LOW";
    }
    return {
      predictedCategoryId: predicted,
      confidenceScore: confidence,
      isDuplicateOf: context.duplicateCandidateId,
      suggestedKbId: context.suggestedKbId,
      suggestedPriority,
    };
  }
}
