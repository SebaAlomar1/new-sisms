import type { IncidentPriority } from "@prisma/client";

export interface AiClassificationInput {
  title: string;
  description: string;
}

export interface AiClassificationResult {
  predictedCategoryId: number;
  confidenceScore: number;
  isDuplicateOf: number | null;
  suggestedKbId: number | null;
  suggestedPriority: IncidentPriority;
}

export interface IAiProvider {
  classify(input: AiClassificationInput, context: AiContext): Promise<AiClassificationResult>;
}

export interface AiContext {
  categories: { id: number; name: string }[];
  duplicateCandidateId: number | null;
  suggestedKbId: number | null;
}
