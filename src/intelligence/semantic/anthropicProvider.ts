import type { CaptionSegment } from "../../types";
import type {
  SegmentAnalysis,
  SegmentEmotion,
  SegmentIntent,
} from "../types/semantic";
import { findEmphasisWords } from "./emphasisHeuristics";
import type {
  SemanticAnalysisProvider,
  SemanticAnalysisRequest,
} from "./provider";

/**
 * Real semantic analysis via a direct call to the Anthropic Messages API.
 * For use OUTSIDE Claude Code (a headless script, a server job, CI) — inside
 * Claude Code, prefer having the running Claude session perform this
 * reasoning itself (see the remotion-video skill) rather than paying for a
 * nested API call.
 *
 * Requires ANTHROPIC_API_KEY in the environment. No key is hard-coded or
 * invented — set it via .env (git-ignored) or your shell/CI secrets.
 */

const ANTHROPIC_MESSAGES_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_API_VERSION = "2023-06-01";
const DEFAULT_MODEL = "claude-sonnet-5";

const INTENTS: SegmentIntent[] = [
  "hook",
  "introduction",
  "explanation",
  "example",
  "statistic",
  "comparison",
  "story",
  "joke",
  "emotionalMoment",
  "revelation",
  "transition",
  "cta",
  "conclusion",
  "other",
];

const EMOTIONS: SegmentEmotion[] = [
  "neutral",
  "excited",
  "serious",
  "dramatic",
  "humorous",
  "emotional",
  "surprising",
  "motivational",
  "urgent",
];

interface RawSegmentJudgement {
  id: string;
  topic?: string;
  intent: string;
  intentConfidence: number;
  emotion: string;
  emotionConfidence: number;
  importance: number;
  hookScore: number;
  informationDensity: number;
  visualOpportunity: number;
  punchInOpportunity: boolean;
  brollSubject?: string;
  brollKeywords?: string[];
}

const segmentText = (segment: CaptionSegment) =>
  segment.words.map((w) => w.text).join(" ");

const buildPrompt = (request: SemanticAnalysisRequest) => {
  const segments = request.track.segments.map((s) => ({
    id: s.id,
    startMs: s.startMs,
    endMs: s.endMs,
    text: segmentText(s),
  }));

  return `You are a senior video editor performing shot-by-shot editorial analysis of a transcript.
${request.projectIntent ? `Project intent: ${request.projectIntent}\n` : ""}${request.audience ? `Audience: ${request.audience}\n` : ""}
The speech may be English, Hindi, or natural Hinglish (mixed) — analyze it as-is, do not translate it.

For EACH segment below, judge:
- intent: one of ${INTENTS.join(", ")}
- emotion: one of ${EMOTIONS.join(", ")}
- importance (0-1): overall editorial importance
- hookScore (0-1): only meaningful for the first few segments
- informationDensity (0-1)
- visualOpportunity (0-1): how much this segment would benefit from additional visual treatment
- punchInOpportunity (boolean): would a subtle camera punch-in emphasize this moment
- brollSubject / brollKeywords: only if genuinely useful b-roll exists for this content, else omit

Respond with ONLY a JSON array (no prose, no markdown fences), one object per segment, each shaped exactly as:
{"id": string, "topic": string | omitted, "intent": string, "intentConfidence": number, "emotion": string, "emotionConfidence": number, "importance": number, "hookScore": number, "informationDensity": number, "visualOpportunity": number, "punchInOpportunity": boolean, "brollSubject": string | omitted, "brollKeywords": string[] | omitted}

Segments:
${JSON.stringify(segments, null, 2)}`;
};

const extractJsonArray = (text: string): unknown => {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\[[\s\S]*\]/);
    if (!match) {
      throw new Error(
        "Anthropic response did not contain a parseable JSON array.",
      );
    }
    return JSON.parse(match[0]);
  }
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export const anthropicSemanticProvider: SemanticAnalysisProvider = {
  name: "anthropic-messages-api",
  async analyze(request: SemanticAnalysisRequest): Promise<SegmentAnalysis[]> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY is not set. Add it to your environment (.env, shell export, or CI secret) " +
          "before using anthropicSemanticProvider — or run this analysis inside Claude Code instead, " +
          "where the active session can do it directly without an API call.",
      );
    }

    const response = await fetch(ANTHROPIC_MESSAGES_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_API_VERSION,
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL,
        max_tokens: 4096,
        messages: [{ role: "user", content: buildPrompt(request) }],
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Anthropic API request failed (${response.status}): ${await response.text()}`,
      );
    }

    const data = (await response.json()) as {
      content: { type: string; text?: string }[];
    };
    const textBlock = data.content.find((block) => block.type === "text");
    if (!textBlock?.text) {
      throw new Error("Anthropic response contained no text content.");
    }

    const parsed = extractJsonArray(textBlock.text) as RawSegmentJudgement[];
    const byId = new Map(parsed.map((j) => [j.id, j]));

    return request.track.segments.map((segment) => {
      const judgement = byId.get(segment.id);
      const text = segmentText(segment);
      const emphasisWords = findEmphasisWords(segment);

      if (!judgement) {
        throw new Error(
          `Anthropic response was missing a judgement for segment "${segment.id}".`,
        );
      }

      const intentValue = INTENTS.includes(judgement.intent as SegmentIntent)
        ? (judgement.intent as SegmentIntent)
        : "other";
      const emotionValue = EMOTIONS.includes(
        judgement.emotion as SegmentEmotion,
      )
        ? (judgement.emotion as SegmentEmotion)
        : "neutral";

      return {
        id: segment.id,
        startMs: segment.startMs,
        endMs: segment.endMs,
        text,
        topic: judgement.topic,
        intent: {
          value: intentValue,
          confidence: clamp01(judgement.intentConfidence ?? 0.6),
        },
        emotion: {
          value: emotionValue,
          confidence: clamp01(judgement.emotionConfidence ?? 0.6),
        },
        importance: clamp01(judgement.importance ?? 0.4),
        emphasisWords,
        hookScore: clamp01(judgement.hookScore ?? 0),
        informationDensity: clamp01(judgement.informationDensity ?? 0.4),
        visualOpportunity: clamp01(judgement.visualOpportunity ?? 0.3),
        brollOpportunity: judgement.brollSubject
          ? {
              id: `broll-${segment.id}`,
              startMs: segment.startMs,
              endMs: segment.endMs,
              subject: judgement.brollSubject,
              keywords: judgement.brollKeywords ?? [],
              reason: `LLM-suggested b-roll for: "${text}"`,
              priority: 0.5,
            }
          : undefined,
        punchInOpportunity: Boolean(judgement.punchInOpportunity),
        captionEmphasis: emphasisWords,
        source: "llm",
      };
    });
  },
};
