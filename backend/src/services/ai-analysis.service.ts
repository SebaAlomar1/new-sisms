import { Prisma } from "@prisma/client";
import {
  FALLBACK_CATEGORY_NAME,
  isPublicEmergencyCategory,
} from "../domain/categories.js";
import { AiAnalysisRepository } from "../repositories/ai-analysis.repository.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import { IncidentRepository } from "../repositories/incident.repository.js";
import { KnowledgeBaseRepository } from "../repositories/knowledge-base.repository.js";
import type { AiClassificationResult } from "./ai/IAiProvider.js";
import type { IAiProvider } from "./ai/IAiProvider.js";

export type ClassifiedIncident = AiClassificationResult & {
  suggestedKbId: number | null;
};

export class AiAnalysisService {
  constructor(
    private readonly aiRepo: AiAnalysisRepository,
    private readonly categories: CategoryRepository,
    private readonly incidents: IncidentRepository,
    private readonly knowledge: KnowledgeBaseRepository,
    private readonly provider: IAiProvider
  ) {}

  async classifyForNewIncident(title: string, description: string): Promise<ClassifiedIncident> {
    const allCategories = await this.categories.listAll();
    // The DB may still contain legacy IT categories ("Network", "Hardware",
    // etc.) from old KB seed data. Restrict the classifier to the
    // public-emergency catalogue so reports cannot be mis-classified as a
    // stale IT bucket. We sort the fallback "Public Services" category to
    // the end so it is only picked when no other hint matches.
    const publicCategories = allCategories
      .filter((c) => isPublicEmergencyCategory(c.name))
      .sort((a, b) => {
        if (a.name.toLowerCase() === FALLBACK_CATEGORY_NAME.toLowerCase()) return 1;
        if (b.name.toLowerCase() === FALLBACK_CATEGORY_NAME.toLowerCase()) return -1;
        return a.id - b.id;
      });
    const usable = publicCategories.length > 0 ? publicCategories : allCategories;
    const duplicate = await this.incidents.findSimilarOpenByTitle(title);
    const ai = await this.provider.classify(
      { title, description },
      {
        categories: usable.map((c) => ({ id: c.id, name: c.name })),
        duplicateCandidateId: duplicate?.id ?? null,
        suggestedKbId: null,
      }
    );
    const kb = await this.knowledge.firstPublishedByCategory(ai.predictedCategoryId);
    return {
      ...ai,
      suggestedKbId: kb?.id ?? null,
    };
  }

  async persistForIncident(incidentId: number, ai: ClassifiedIncident) {
    return this.aiRepo.create({
      incident: { connect: { id: incidentId } },
      predictedCategory: { connect: { id: ai.predictedCategoryId } },
      confidenceScore: new Prisma.Decimal(ai.confidenceScore.toFixed(4)),
      duplicateOfOriginal: ai.isDuplicateOf ? { connect: { id: ai.isDuplicateOf } } : undefined,
      suggestedKb: ai.suggestedKbId ? { connect: { id: ai.suggestedKbId } } : undefined,
    });
  }
}
