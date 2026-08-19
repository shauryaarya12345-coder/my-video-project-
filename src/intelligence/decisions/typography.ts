import { CAPTION_PRESETS } from "../../captions/presets";
import type { CaptionDecision } from "../types/plan";
import type { SegmentAnalysis } from "../types/semantic";
import type { EditorialStyle } from "../types/style";

/**
 * Phase 4/11 — caption intelligence and kinetic-typography selection. Reuses
 * the existing CAPTION_PRESETS (src/captions/presets.ts) rather than
 * inventing new caption styling; the only "decision" made here is which
 * preset/mode fits the editorial style and which words across the transcript
 * should carry emphasis styling.
 */
export const generateCaptionDecision = (
  segments: SegmentAnalysis[],
  style: EditorialStyle,
): CaptionDecision => {
  const emphasisWords = Array.from(
    new Set(segments.flatMap((s) => s.captionEmphasis)),
  );
  const basePreset = CAPTION_PRESETS[style.captionStyle];

  // Very fast pacing reads better one word at a time; slower styles keep the preset's own default mode.
  const mode =
    style.pacing === "veryFast" || style.pacing === "fast"
      ? "word-by-word"
      : basePreset.mode;

  return {
    style: { ...basePreset, mode },
    emphasisWords,
    reason: `Selected the "${style.captionStyle}" caption preset for the "${style.preset}" editorial style (pacing: ${style.pacing}).`,
    confidence: 0.7,
    priority: 0.5,
  };
};
