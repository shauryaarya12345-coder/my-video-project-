import type {
  AudioDecision,
  SceneEditPlan,
  TransitionDecision,
} from "../types/plan";
import type { EditorialStyle } from "../types/style";

const IMPACTFUL_TRANSITIONS = new Set([
  "flash",
  "glitch",
  "shake",
  "whipPan",
  "speedRamp",
]);

/**
 * Phase 14/15 — audio editing intelligence. Standard music fade in/out at
 * the project bounds, plus sfx *recommendations* at high-impact transitions.
 * Per rule "dialogue always has priority over music": this module never
 * raises music volume over dialogue — ducking itself is configured directly
 * on voiceover clips via AudioClipConfig.duckOthers in the compiler, so
 * there's no code path where it could be skipped.
 *
 * No sfx AudioDecision ever gets a `clip` unless a real asset was matched
 * (see broll.ts's matching pattern — apply the same idea to public/sfx/ if
 * you want this wired to real files); otherwise it's a recommendation only.
 */
export const generateAudioDecisions = (
  scenes: SceneEditPlan[],
  transitions: TransitionDecision[],
  style: EditorialStyle,
): AudioDecision[] => {
  const decisions: AudioDecision[] = [];
  if (scenes.length === 0) return decisions;

  decisions.push({
    type: "fadeIn",
    atMs: scenes[0].startMs,
    durationMs: 500,
    reason: "Standard music fade-in at the project start.",
    confidence: 0.8,
    priority: 0.2,
  });

  const lastScene = scenes[scenes.length - 1];
  decisions.push({
    type: "fadeOut",
    atMs: Math.max(lastScene.startMs, lastScene.endMs - 500),
    durationMs: 500,
    reason: "Standard music fade-out at the project end.",
    confidence: 0.8,
    priority: 0.2,
  });

  for (const transition of transitions) {
    if (
      !transition.transition ||
      !IMPACTFUL_TRANSITIONS.has(transition.transition.name)
    )
      continue;
    if (style.musicIntensity < 0.3) continue;
    const incomingScene = scenes[transition.atSceneBoundaryIndex + 1];
    if (!incomingScene) continue;
    decisions.push({
      type: "sfx",
      atMs: incomingScene.startMs,
      reason: `"${transition.transition.name}" transition would benefit from an impact/whoosh sfx — no local sfx asset matched, so no clip is attached. Add one under public/sfx/ to wire it up.`,
      confidence: 0.4,
      priority: 0.3,
    });
  }

  return decisions;
};
