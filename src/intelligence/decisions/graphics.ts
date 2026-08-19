import { MAX_CONCURRENT_GRAPHICS_PER_SCENE } from "../rules";
import type { GraphicOpportunity, SegmentAnalysis } from "../types/semantic";

const STAT_RE = /\d+([.,]\d+)?\s?%/;

/**
 * Phase 7 — motion-graphics intelligence. Pass through any graphic the
 * semantic analysis already attached (LLM-suggested), plus one deterministic
 * rule: a segment whose intent is "statistic" and whose text contains a real
 * number/percentage gets a `statistic` graphic proposed — rule
 * "graphics-communicate": never inserted as pure decoration.
 */
export const generateGraphicOpportunities = (
  segments: SegmentAnalysis[],
): GraphicOpportunity[] => {
  const opportunities: GraphicOpportunity[] = [];

  for (const segment of segments) {
    if (segment.graphicOpportunity) {
      opportunities.push(segment.graphicOpportunity);
      continue;
    }

    const statMatch = segment.text.match(STAT_RE);
    if (statMatch && segment.intent.value === "statistic") {
      opportunities.push({
        id: `stat-${segment.id}`,
        startMs: segment.startMs,
        endMs: segment.endMs,
        kind: "statistic",
        content: {
          value: statMatch[0].trim(),
          caption: segment.text.slice(0, 60),
        },
        reason: `Segment states a concrete statistic ("${statMatch[0].trim()}") — worth communicating visually, not just as audio.`,
        priority: 0.6,
      });
    }
  }

  return opportunities;
};

/** Rule "no-overcrowding": keeps only the highest-priority graphics within a single scene. */
export const capGraphicsPerScene = (
  opportunities: GraphicOpportunity[],
): GraphicOpportunity[] =>
  [...opportunities]
    .sort((a, b) => b.priority - a.priority)
    .slice(0, MAX_CONCURRENT_GRAPHICS_PER_SCENE);
