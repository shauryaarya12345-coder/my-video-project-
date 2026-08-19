import {
  MIN_PUNCH_IN_GAP_MS,
  PUNCH_IN_MAX_SCALE,
  PUNCH_IN_MIN_IMPORTANCE,
  PUNCH_IN_STRONG_SCALE,
  PUNCH_IN_SUBTLE_SCALE,
} from "../rules";
import type { CameraMoveDecision } from "../types/plan";
import type { SegmentAnalysis } from "../types/semantic";
import type { EditorialStyle } from "../types/style";

/**
 * Phase 6 — automatic punch-ins for talking-head footage. Triggers only on
 * segments the semantic analysis flagged as punchInOpportunity AND above a
 * minimum importance, spaced at least MIN_PUNCH_IN_GAP_MS apart so scale
 * deliberately varies instead of ratcheting up continuously (rule
 * "punch-in-for-meaning").
 */
export const generateCameraMoveDecisions = (
  segments: SegmentAnalysis[],
  style: EditorialStyle,
): CameraMoveDecision[] => {
  if (style.cameraMovement === "none") return [];

  const decisions: CameraMoveDecision[] = [];
  let lastPunchInEndMs = Number.NEGATIVE_INFINITY;

  for (const segment of segments) {
    if (
      !segment.punchInOpportunity ||
      segment.importance < PUNCH_IN_MIN_IMPORTANCE
    )
      continue;
    if (segment.startMs - lastPunchInEndMs < MIN_PUNCH_IN_GAP_MS) continue;

    let scale = PUNCH_IN_SUBTLE_SCALE;
    const isStrongMoment =
      segment.importance > 0.75 ||
      segment.emotion.value === "urgent" ||
      segment.emotion.value === "excited";
    if (isStrongMoment) {
      scale =
        style.cameraMovement === "aggressive"
          ? PUNCH_IN_MAX_SCALE
          : PUNCH_IN_STRONG_SCALE;
    }
    if (style.cameraMovement === "subtle") {
      scale = Math.min(scale, PUNCH_IN_SUBTLE_SCALE);
    }

    decisions.push({
      startMs: segment.startMs,
      endMs: segment.endMs,
      scalePercent: scale,
      anchor: "center",
      reason: `Punch-in on a "${segment.intent.value}" moment (${segment.emotion.value}), importance ${segment.importance.toFixed(2)}.`,
      confidence: Math.min(segment.intent.confidence, 0.85),
      priority: segment.importance,
    });
    lastPunchInEndMs = segment.endMs;
  }

  return decisions;
};
