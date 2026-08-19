import type { TextAnimationConfig } from "../types";

/** Named, reusable kinetic-typography combos — pass to a text layer's `animation`. */
export const TEXT_ANIMATION_PRESETS = {
  kineticPop: {
    unit: "word",
    style: "kineticPop",
    unitDurationInFrames: 14,
    staggerFrames: 4,
    easing: { kind: "spring", preset: "bouncy" },
  },
  typewriter: {
    unit: "char",
    style: "typewriter",
    unitDurationInFrames: 1,
    staggerFrames: 2,
  },
  fadeUpWords: {
    unit: "word",
    style: "fadeUp",
    unitDurationInFrames: 16,
    staggerFrames: 3,
    easing: "easeOutCubic",
  },
  charWave: {
    unit: "char",
    style: "wave",
    unitDurationInFrames: 14,
    staggerFrames: 2,
  },
  lineReveal: {
    unit: "line",
    style: "slideUp",
    unitDurationInFrames: 20,
    staggerFrames: 8,
    easing: "easeOutBack",
  },
  slideWords: {
    unit: "word",
    style: "slideIn",
    unitDurationInFrames: 16,
    staggerFrames: 4,
  },
} satisfies Record<string, TextAnimationConfig>;

export type TextAnimationPresetName = keyof typeof TEXT_ANIMATION_PRESETS;
