import type { CaptionTrack } from "../../types";
import type { SegmentAnalysis } from "../types/semantic";

export interface SemanticAnalysisRequest {
  track: CaptionTrack;
  projectIntent?: string;
  audience?: string;
}

/**
 * The seam for Phase 2 (Editorial Semantic Analysis) — genuinely a
 * language-understanding task, so it's pluggable rather than hardcoded.
 * Three real implementations exist:
 *
 *  - Claude itself, reasoning over the transcript following the rubric in
 *    .claude/skills/remotion-video/SKILL.md and writing SegmentAnalysis[]
 *    directly (the recommended path inside Claude Code — no extra API call).
 *  - anthropicProvider.ts: a real fetch-based call to the Anthropic Messages
 *    API, for headless/non-Claude-Code use. Isolated behind ANTHROPIC_API_KEY.
 *  - heuristicProvider.ts: a deterministic, keyword-rule fallback with
 *    deliberately low confidence scores — useful for a quick preview or when
 *    no LLM is available, never presented as equivalent to real understanding.
 */
export interface SemanticAnalysisProvider {
  name: string;
  analyze(request: SemanticAnalysisRequest): Promise<SegmentAnalysis[]>;
}
