/**
 * The formal rule system (spec section 20). Each rule is documented data —
 * shown verbatim in Inspection Mode / QA output — and, where a rule implies
 * a concrete threshold, that threshold is exported as a real constant used
 * by decisions/* and qa/editorialQA.ts. Rules aren't just prose here; they
 * have teeth.
 */

export interface EditorialRule {
  id: string;
  title: string;
  description: string;
}

export const EDITORIAL_RULES: EditorialRule[] = [
  {
    id: "effect-needs-reason",
    title: "Do not use an effect without an editorial reason.",
    description:
      "Every EffectDecision must carry a non-empty `reason` tied to the content, not decoration for its own sake.",
  },
  {
    id: "transition-needs-reason",
    title: "Do not use a transition merely because two scenes are adjacent.",
    description:
      "A TransitionDecision's `transition` may be null (a hard cut) — that is the default, not a fallback.",
  },
  {
    id: "prefer-cuts",
    title: "Prefer cuts for normal conversational footage.",
    description:
      "decisions/transitions.ts only proposes a real transition on a topic/energy/emotion change, scene boundary, or explicit style request.",
  },
  {
    id: "punch-in-for-meaning",
    title: "Use punch-ins to emphasize meaning, not continuously.",
    description:
      "Camera moves require a SegmentAnalysis with punchInOpportunity or importance above a threshold, and are spaced out — see MIN_PUNCH_IN_GAP_MS.",
  },
  {
    id: "preserve-meaningful-pauses",
    title: "Do not remove emotionally meaningful pauses.",
    description:
      "decisions/cuts.ts never marks a pause for removal when its segment's emotion is dramatic/emotional/serious, regardless of duration.",
  },
  {
    id: "no-overcrowding",
    title: "Do not overcrowd the screen.",
    description:
      "MAX_CONCURRENT_GRAPHICS_PER_SCENE and MAX_STACKED_EFFECTS_PER_LAYER cap simultaneous visual elements.",
  },
  {
    id: "visual-hierarchy",
    title: "Maintain visual hierarchy.",
    description:
      "Graphics/captions/B-roll layering follows a fixed zIndex order in the compiler so nothing important is ever occluded.",
  },
  {
    id: "captions-readable",
    title: "Captions must remain readable.",
    description:
      "qa/editorialQA.ts checks line length against the caption style's maxCharsPerLine/safeMarginPct.",
  },
  {
    id: "dialogue-priority",
    title: "Dialogue always has priority over music.",
    description:
      "Any voiceover/dialogue clip with duckOthers implies music volume drops — see decisions/audio.ts.",
  },
  {
    id: "graphics-communicate",
    title: "Motion graphics should communicate information.",
    description:
      "GraphicOpportunity is only generated from a statistic/comparison/definition in the transcript, never inserted decoratively.",
  },
  {
    id: "effects-support-direction",
    title: "Effects should support the creative direction.",
    description:
      "decisions/effects.ts only proposes effects compatible with the selected EditorialStyle (see EFFECT_STYLE_COMPATIBILITY).",
  },
  {
    id: "not-every-feature",
    title: "Do not use every available feature in one video.",
    description:
      "The compiler and decision engines are budget-driven (density scores 0-1), not exhaustive — most transitions/effects in the toolkit will go unused in any single edit, by design.",
  },
  {
    id: "scene-consistency",
    title: "Maintain consistency within a scene.",
    description:
      "All layers compiled from one SceneEditPlan share the plan's effect/caption style — no per-layer style drift within a scene.",
  },
  {
    id: "visual-variation",
    title: "Use visual variation to prevent monotony.",
    description:
      "retention/retentionAnalysis.ts scores visual variation and QA/recommendations flag long stretches with no cut/camera-move/graphic.",
  },
  {
    id: "story-first",
    title: "The edit should serve the story first and showcase effects second.",
    description:
      "Every decision generator requires a SegmentAnalysis-derived reason; there is no code path that adds a transition/effect/graphic without one.",
  },
];

// Concrete thresholds implied by the rules above — imported by decisions/* and qa/*.
export const MAX_STACKED_EFFECTS_PER_LAYER = 3;
export const MAX_CONCURRENT_GRAPHICS_PER_SCENE = 2;
export const MIN_PUNCH_IN_GAP_MS = 4000;
export const PUNCH_IN_SUBTLE_SCALE = 107;
export const PUNCH_IN_STRONG_SCALE = 116;
export const PUNCH_IN_MAX_SCALE = 122;
/** Below this importance, a punch-in is never proposed even if the segment is marked as an opportunity. */
export const PUNCH_IN_MIN_IMPORTANCE = 0.45;
/** Pauses shorter than this are never cut — they read as normal speech cadence, not dead air. */
export const MIN_DEAD_AIR_MS_TO_CONSIDER_CUTTING = 900;
export const EMOTIONALLY_PROTECTED_EMOTIONS = new Set([
  "dramatic",
  "emotional",
  "serious",
]);
