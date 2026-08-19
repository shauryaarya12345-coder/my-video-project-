import {
  EMOTIONALLY_PROTECTED_EMOTIONS,
  MIN_DEAD_AIR_MS_TO_CONSIDER_CUTTING,
} from "../rules";
import type { CutDecision } from "../types/plan";
import type { SegmentAnalysis } from "../types/semantic";
import type {
  FillerWordHit,
  PauseInfo,
  RepeatedPhraseHit,
} from "../types/transcriptAnalysis";

const findSegmentAt = (segments: SegmentAnalysis[], ms: number) =>
  segments.find((s) => ms >= s.startMs && ms <= s.endMs);

/**
 * Phase 5 — intelligent dead-air/filler/retake editing. Deliberately NOT
 * "remove every pause": a pause inside a dramatic/emotional/serious moment
 * is explicitly preserved (rule "preserve-meaningful-pauses"), and filler
 * words inside high-importance segments are left alone rather than cut on
 * sight.
 */
export const generateCutDecisions = (
  pauses: PauseInfo[],
  fillerWords: FillerWordHit[],
  repeatedPhrases: RepeatedPhraseHit[],
  segments: SegmentAnalysis[],
): CutDecision[] => {
  const decisions: CutDecision[] = [];

  for (const pause of pauses) {
    if (pause.classification !== "dead-air" && pause.classification !== "long")
      continue;
    if (pause.durationMs < MIN_DEAD_AIR_MS_TO_CONSIDER_CUTTING) continue;

    // A pause carries emotional weight whether it's the beat right after a heavy statement
    // lands, or the breath right before one — check both neighboring segments.
    const before = findSegmentAt(segments, pause.startMs);
    const after = findSegmentAt(segments, pause.endMs);
    const protectedSegment = [before, after].find(
      (s) => s && EMOTIONALLY_PROTECTED_EMOTIONS.has(s.emotion.value),
    );
    if (protectedSegment) {
      decisions.push({
        type: "keep",
        startMs: pause.startMs,
        endMs: pause.endMs,
        reason: `Preserved: ${pause.durationMs}ms pause next to a "${protectedSegment.emotion.value}" moment — rule "preserve-meaningful-pauses".`,
        confidence: 0.7,
        priority: 0.6,
      });
      continue;
    }

    decisions.push({
      type: "remove",
      startMs: pause.startMs,
      endMs: pause.endMs,
      reason: `${pause.classification === "dead-air" ? "Dead air" : "Long pause"} (${pause.durationMs}ms) with no protecting emotional context.`,
      confidence: pause.classification === "dead-air" ? 0.75 : 0.5,
      priority: 0.5,
    });
  }

  for (const hit of fillerWords) {
    const segment = findSegmentAt(segments, hit.word.startMs);
    if (segment && segment.importance > 0.6) continue;
    decisions.push({
      type: "remove",
      startMs: hit.word.startMs,
      endMs: hit.word.endMs,
      reason: `Filler word "${hit.term}".`,
      confidence: 0.55,
      priority: 0.3,
    });
  }

  for (const repeated of repeatedPhrases) {
    for (const occurrence of repeated.occurrences.slice(0, -1)) {
      decisions.push({
        type: "remove",
        startMs: occurrence.startMs,
        endMs: occurrence.endMs,
        reason: `Repeated phrase "${repeated.text}" — kept the later, presumably cleaner take.`,
        confidence: 0.5,
        priority: 0.4,
      });
    }
  }

  return decisions.sort((a, b) => a.startMs - b.startMs);
};
