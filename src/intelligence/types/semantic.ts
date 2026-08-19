/**
 * Editorial semantic analysis of transcript segments — Phase 2. This is a
 * genuine language-understanding task (topic/intent/emotion/hook detection),
 * so it is produced by a pluggable SemanticAnalysisProvider (see
 * src/intelligence/semantic/) rather than hardcoded — either the Claude
 * session itself (recommended — see the remotion-video skill), a real
 * Anthropic API call, or a low-confidence rule-based fallback. Every value
 * here carries a confidence score for exactly that reason.
 */

export type SegmentIntent =
  | "hook"
  | "introduction"
  | "explanation"
  | "example"
  | "statistic"
  | "comparison"
  | "story"
  | "joke"
  | "emotionalMoment"
  | "revelation"
  | "transition"
  | "cta"
  | "conclusion"
  | "other";

export type SegmentEmotion =
  | "neutral"
  | "excited"
  | "serious"
  | "dramatic"
  | "humorous"
  | "emotional"
  | "surprising"
  | "motivational"
  | "urgent";

export interface ScoredValue<T> {
  value: T;
  confidence: number;
}

export interface BrollOpportunity {
  id: string;
  startMs: number;
  endMs: number;
  subject: string;
  keywords: string[];
  reason: string;
  priority: number;
  /** Only set when a real file was found under public/ — see decisions/broll.ts. Never invented. */
  matchedAssetPath?: string;
}

export type GraphicKind =
  | "titleCard"
  | "lowerThird"
  | "callout"
  | "statistic"
  | "quoteCard"
  | "comparisonCard"
  | "progressBar"
  | "icon"
  | "diagram";

export interface GraphicOpportunity {
  id: string;
  startMs: number;
  endMs: number;
  kind: GraphicKind;
  content: Record<string, string | number>;
  reason: string;
  priority: number;
}

export interface SegmentAnalysis {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
  topic?: string;
  intent: ScoredValue<SegmentIntent>;
  emotion: ScoredValue<SegmentEmotion>;
  /** 0-1 overall editorial importance of this segment. */
  importance: number;
  /** Exact words (verbatim substrings of `text`) worth visually/vocally emphasizing. */
  emphasisWords: string[];
  /** 0-1, only meaningful for early segments — how strong a hook this is. */
  hookScore: number;
  informationDensity: number;
  /** 0-1: how much this segment would benefit from *any* additional visual treatment. */
  visualOpportunity: number;
  brollOpportunity?: BrollOpportunity;
  graphicOpportunity?: GraphicOpportunity;
  punchInOpportunity: boolean;
  captionEmphasis: string[];
  /** Who/what produced this analysis — surfaced so low-confidence heuristic output is never silently trusted like an LLM's. */
  source: "llm" | "heuristic";
}
