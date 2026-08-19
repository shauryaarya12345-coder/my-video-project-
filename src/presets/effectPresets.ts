import type { EffectConfig } from "../types";

/** Named, reusable effect stacks — spread the array onto a layer's `effects`. */
export const EFFECT_PRESETS = {
  filmGrain: [{ name: "filmGrain", intensity: 0.35 }],
  cinematicLook: [
    { name: "colorGrade", contrast: 1.08, saturation: 0.92, temperature: 0.15 },
    { name: "vignette", intensity: 0.5, spread: 0.55 },
    { name: "filmGrain", intensity: 0.18 },
  ],
  vhsRetro: [{ name: "vhs", intensity: 0.7 }],
  cleanModern: [{ name: "colorGrade", contrast: 1.05, saturation: 1.05 }],
  dreamyGlow: [
    { name: "blur", pixels: 2, direction: "none" },
    { name: "lightLeak", intensity: 0.4, position: "top-right" },
    { name: "colorGrade", brightness: 1.05, saturation: 1.1 },
  ],
  noirGrade: [
    { name: "colorGrade", saturation: 0.15, contrast: 1.25 },
    { name: "vignette", intensity: 0.65 },
  ],
  highEnergyGlitch: [
    { name: "glitch", intensity: 0.8, frequency: 0.5 },
    { name: "rgbSplit", offsetPx: 3 },
  ],
} satisfies Record<string, EffectConfig[]>;

export type EffectPresetName = keyof typeof EFFECT_PRESETS;
