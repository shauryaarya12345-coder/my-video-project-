import type { CaptionSegment } from "../../types";
import type {
  SegmentAnalysis,
  SegmentEmotion,
  SegmentIntent,
} from "../types/semantic";
import { findEmphasisWords, scoreHookiness } from "./emphasisHeuristics";
import type {
  SemanticAnalysisProvider,
  SemanticAnalysisRequest,
} from "./provider";

const CTA_PHRASES = [
  "subscribe",
  "follow",
  "link in bio",
  "comment below",
  "share this",
  "sign up",
  "buy now",
];
const STAT_RE = /\d+([.,]\d+)?%/;
const CONCLUSION_PHRASES = [
  "in conclusion",
  "so that's",
  "to sum up",
  "finally",
  "that's it",
  "that's all",
];
const JOKE_MARKERS = ["haha", "lol", "😂", "funny", "joke"];

const segmentText = (segment: CaptionSegment) =>
  segment.words.map((w) => w.text).join(" ");

const guessIntent = (
  text: string,
  index: number,
  total: number,
): { value: SegmentIntent; confidence: number } => {
  const lower = text.toLowerCase();
  if (index === 0) return { value: "hook", confidence: 0.4 };
  if (CTA_PHRASES.some((p) => lower.includes(p)))
    return { value: "cta", confidence: 0.55 };
  if (STAT_RE.test(text)) return { value: "statistic", confidence: 0.5 };
  if (
    CONCLUSION_PHRASES.some((p) => lower.includes(p)) ||
    index === total - 1
  ) {
    return { value: "conclusion", confidence: 0.4 };
  }
  if (JOKE_MARKERS.some((p) => lower.includes(p)))
    return { value: "joke", confidence: 0.35 };
  if (lower.includes("?")) return { value: "example", confidence: 0.25 };
  return { value: "explanation", confidence: 0.3 };
};

const guessEmotion = (
  text: string,
): { value: SegmentEmotion; confidence: number } => {
  const exclamations = (text.match(/!/g) ?? []).length;
  const lower = text.toLowerCase();
  if (exclamations >= 2) return { value: "excited", confidence: 0.4 };
  if (/(now|hurry|limited|urgent|today only)/.test(lower))
    return { value: "urgent", confidence: 0.35 };
  if (JOKE_MARKERS.some((p) => lower.includes(p)))
    return { value: "humorous", confidence: 0.35 };
  // A trailing ellipsis or a reflective opener ("honestly...", "the truth is...") reads as a
  // weightier, more serious beat — the kind of moment rule "preserve-meaningful-pauses" protects.
  if (
    /\.\.\.|…/.test(text) ||
    /(honestly|the truth is|i'll be honest)/.test(lower)
  ) {
    return { value: "emotional", confidence: 0.3 };
  }
  if (exclamations === 1) return { value: "excited", confidence: 0.25 };
  return { value: "neutral", confidence: 0.5 };
};

/**
 * Deterministic keyword/regex fallback — no language model involved.
 * Confidence scores are deliberately kept modest (never above ~0.55) so
 * downstream decision code and the QA pass can tell this apart from real
 * LLM-produced analysis and weight it accordingly. Prefer letting Claude (or
 * anthropicProvider.ts) perform this step whenever possible.
 */
export const heuristicSemanticProvider: SemanticAnalysisProvider = {
  name: "heuristic-rules",
  async analyze({
    track,
  }: SemanticAnalysisRequest): Promise<SegmentAnalysis[]> {
    const total = track.segments.length;
    return track.segments.map((segment, index) => {
      const text = segmentText(segment);
      const emphasisWords = findEmphasisWords(segment);
      const intent = guessIntent(text, index, total);
      const emotion = guessEmotion(text);
      const hookScore = scoreHookiness(segment, index);
      const informationDensity = Math.min(1, segment.words.length / 20);
      const importance = Math.min(
        1,
        0.25 +
          emphasisWords.length * 0.1 +
          (intent.value === "hook" || intent.value === "cta" ? 0.2 : 0),
      );

      return {
        id: segment.id,
        startMs: segment.startMs,
        endMs: segment.endMs,
        text,
        intent,
        emotion,
        importance,
        emphasisWords,
        hookScore,
        informationDensity,
        visualOpportunity: Math.min(1, 0.2 + emphasisWords.length * 0.15),
        punchInOpportunity: emphasisWords.length > 0 && importance > 0.45,
        captionEmphasis: emphasisWords,
        source: "heuristic",
      };
    });
  },
};
