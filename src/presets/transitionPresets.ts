import type { TransitionConfig } from "../types";

/** Named, reusable transition combos — pass the name to a project's `sceneTransitions`. */
export const TRANSITION_PRESETS = {
  cinematicZoom: {
    name: "cinematicZoom",
    durationInFrames: 30,
    intensity: 0.6,
    easing: "easeInOut",
  },
  whipZoom: {
    name: "whipPan",
    durationInFrames: 14,
    direction: "left",
    intensity: 0.9,
  },
  softCut: { name: "fade", durationInFrames: 12, easing: "easeInOut" },
  softDissolve: { name: "crossDissolve", durationInFrames: 20, intensity: 0.5 },
  punchCut: { name: "flash", durationInFrames: 8, intensity: 0.8 },
  glitchCut: { name: "glitch", durationInFrames: 16, intensity: 0.8 },
  kenBurnsPush: { name: "cameraMove", durationInFrames: 26, intensity: 0.4 },
  circleWipe: { name: "circleReveal", durationInFrames: 24 },
  slideLeftHard: {
    name: "slide",
    direction: "left",
    durationInFrames: 18,
    springy: true,
  },
  rgbGlitch: { name: "rgbSplit", durationInFrames: 14, intensity: 0.7 },
  filmLeak: { name: "lightLeak", durationInFrames: 26 },
  spinReveal: { name: "spin", durationInFrames: 22, intensity: 0.7 },
  speedRampCut: { name: "speedRamp", durationInFrames: 18, intensity: 0.8 },
} satisfies Record<string, TransitionConfig>;

export type TransitionPresetName = keyof typeof TRANSITION_PRESETS;
