import { CAPTION_PRESETS } from "../captions/presets";
import { TEXT_PRESETS } from "../text/presets";
import { EFFECT_PRESETS } from "./effectPresets";
import { TEXT_ANIMATION_PRESETS } from "./textAnimationPresets";
import { TRANSITION_PRESETS } from "./transitionPresets";

export { TRANSITION_PRESETS } from "./transitionPresets";
export type { TransitionPresetName } from "./transitionPresets";
export { EFFECT_PRESETS } from "./effectPresets";
export type { EffectPresetName } from "./effectPresets";
export { TEXT_ANIMATION_PRESETS } from "./textAnimationPresets";
export type { TextAnimationPresetName } from "./textAnimationPresets";
export { CAPTION_PRESETS } from "../captions/presets";
export { TEXT_PRESETS } from "../text/presets";

/** Single entry point for every reusable preset category in the system. */
export const PRESETS = {
  transitions: TRANSITION_PRESETS,
  effects: EFFECT_PRESETS,
  textAnimations: TEXT_ANIMATION_PRESETS,
  captions: CAPTION_PRESETS,
  text: TEXT_PRESETS,
};
