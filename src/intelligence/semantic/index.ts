export type {
  SemanticAnalysisProvider,
  SemanticAnalysisRequest,
} from "./provider";
export { heuristicSemanticProvider } from "./heuristicProvider";
export { anthropicSemanticProvider } from "./anthropicProvider";
export { findEmphasisWords, scoreHookiness } from "./emphasisHeuristics";

import { anthropicSemanticProvider } from "./anthropicProvider";
import { heuristicSemanticProvider } from "./heuristicProvider";
import type { SemanticAnalysisProvider } from "./provider";

export type SemanticProviderName = "heuristic" | "anthropic";

/** Selects a provider by name (or `SEMANTIC_PROVIDER` env var, defaulting to the safe heuristic fallback). */
export const getSemanticProvider = (
  name: SemanticProviderName = (process.env
    .SEMANTIC_PROVIDER as SemanticProviderName) || "heuristic",
): SemanticAnalysisProvider => {
  switch (name) {
    case "heuristic":
      return heuristicSemanticProvider;
    case "anthropic":
      return anthropicSemanticProvider;
    default:
      throw new Error(`Unknown semantic analysis provider: ${name}`);
  }
};
