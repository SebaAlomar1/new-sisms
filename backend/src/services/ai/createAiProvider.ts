import type { Env } from "../../config/env.js";
import type { IAiProvider } from "./IAiProvider.js";
import { StubAiProvider } from "./StubAiProvider.js";
import { EnhancedRuleBasedAiProvider } from "./EnhancedRuleBasedAiProvider.js";
import { GoogleGeminiAiProvider } from "./GoogleGeminiAiProvider.js";

export function createAiProvider(env: Env): IAiProvider {
  const rulesFallback = new EnhancedRuleBasedAiProvider();

  if (env.AI_PROVIDER === "gemini") {
    if (!env.GOOGLE_AI_API_KEY?.trim()) {
      throw new Error("GOOGLE_AI_API_KEY is required when AI_PROVIDER=gemini");
    }
    return new GoogleGeminiAiProvider(
      env.GOOGLE_AI_API_KEY.trim(),
      env.GEMINI_MODEL,
      rulesFallback
    );
  }

  if (env.AI_PROVIDER === "enhanced") {
    return rulesFallback;
  }

  return new StubAiProvider();
}
