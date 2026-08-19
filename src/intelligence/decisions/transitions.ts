import { TRANSITION_PRESETS } from "../../presets/transitionPresets";
import type { TransitionConfig } from "../../types";
import type { SceneEditPlan, TransitionDecision } from "../types/plan";
import type {
  EditingStylePreset,
  EditorialStyle,
  TransitionFrequency,
} from "../types/style";

/** Higher threshold = a stronger scene-change signal is required before a transition (vs. a hard cut) is proposed. */
const FREQUENCY_TO_THRESHOLD: Record<TransitionFrequency, number> = {
  minimal: 0.75,
  occasional: 0.5,
  frequent: 0.25,
};

const pickTransitionForChange = (
  stylePreset: EditingStylePreset,
  changeStrength: number,
): TransitionConfig => {
  if (stylePreset === "cinematic" || stylePreset === "documentary")
    return TRANSITION_PRESETS.softDissolve;
  if (
    stylePreset === "tiktok" ||
    stylePreset === "highEnergySocial" ||
    stylePreset === "instagramReel"
  ) {
    return changeStrength > 0.7
      ? TRANSITION_PRESETS.glitchCut
      : TRANSITION_PRESETS.whipZoom;
  }
  if (stylePreset === "musicVideo") return TRANSITION_PRESETS.speedRampCut;
  if (stylePreset === "commercial") return TRANSITION_PRESETS.kenBurnsPush;
  return TRANSITION_PRESETS.softCut;
};

/**
 * Phase 12 — transition intelligence. Default is a hard cut (rule
 * "prefer-cuts"); a real TransitionConfig is only proposed when the scene
 * boundary shows a strong enough topic/emotion/importance change, gated by
 * the style's transitionFrequency. This is the opposite of randomly
 * distributing the 20+ available transitions across a video.
 */
export const generateTransitionDecisions = (
  scenes: SceneEditPlan[],
  style: EditorialStyle,
): TransitionDecision[] => {
  const decisions: TransitionDecision[] = [];
  const threshold = FREQUENCY_TO_THRESHOLD[style.transitionFrequency];

  for (let i = 0; i < scenes.length - 1; i += 1) {
    const outgoing = scenes[i];
    const incoming = scenes[i + 1];
    const lastSegment = outgoing.segments[outgoing.segments.length - 1];
    const firstSegment = incoming.segments[0];

    const emotionChanged = Boolean(
      lastSegment &&
      firstSegment &&
      lastSegment.emotion.value !== firstSegment.emotion.value,
    );
    const topicChanged = Boolean(
      lastSegment?.topic &&
      firstSegment?.topic &&
      lastSegment.topic !== firstSegment.topic,
    );
    const importanceJump = firstSegment?.importance ?? 0;
    const changeStrength =
      (emotionChanged ? 0.4 : 0) +
      (topicChanged ? 0.4 : 0) +
      importanceJump * 0.3;

    if (changeStrength >= threshold) {
      decisions.push({
        atSceneBoundaryIndex: i,
        // eslint-disable-next-line @remotion/non-pure-animation -- plain decision data (a TransitionConfig value), not a render path
        transition: pickTransitionForChange(style.preset, changeStrength),
        reason: `Scene-change strength ${changeStrength.toFixed(2)} ≥ ${threshold} for "${style.transitionFrequency}" transitions (${
          [emotionChanged && "emotion changed", topicChanged && "topic changed"]
            .filter(Boolean)
            .join(", ") || "importance jump"
        }).`,
        confidence: 0.55,
        priority: changeStrength,
      });
    } else {
      decisions.push({
        atSceneBoundaryIndex: i,
        // eslint-disable-next-line @remotion/non-pure-animation -- plain decision data (a TransitionConfig value), not a render path
        transition: null,
        reason: `Hard cut — rule "prefer-cuts": change strength ${changeStrength.toFixed(2)} below the ${threshold} threshold for this style.`,
        confidence: 0.6,
        priority: 0.3,
      });
    }
  }

  return decisions;
};
