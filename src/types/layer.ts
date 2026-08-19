import type { AnimationConfig, TransformInput } from "./common";
import type { ElementContent, LayerBlend, MaskConfig } from "./content";
import type { EffectConfig } from "./effects";

export type EntranceAnimationName =
  | "none"
  | "fadeIn"
  | "slideInLeft"
  | "slideInRight"
  | "slideInUp"
  | "slideInDown"
  | "zoomIn"
  | "zoomOut"
  | "popIn"
  | "bounceIn"
  | "spinIn"
  | "blurIn"
  | "flipInX"
  | "flipInY";

export type ExitAnimationName =
  | "none"
  | "fadeOut"
  | "slideOutLeft"
  | "slideOutRight"
  | "slideOutUp"
  | "slideOutDown"
  | "zoomOutExit"
  | "popOut"
  | "blurOut";

export type LoopAnimationName =
  | "none"
  | "float"
  | "pulse"
  | "sway"
  | "rotateLoop"
  | "breathe";

export interface LayerAnimation {
  entrance?: { name: EntranceAnimationName } & AnimationConfig;
  exit?: { name: ExitAnimationName } & AnimationConfig;
  loop?: {
    name: LoopAnimationName;
    amplitude?: number;
    speedHz?: number;
  };
}

export interface Layer extends LayerBlend {
  id: string;
  name?: string;
  content: ElementContent;
  transform?: TransformInput;
  animation?: LayerAnimation;
  effects?: EffectConfig[];
  mask?: MaskConfig;
  /** Frame the layer starts on, relative to its scene's start. */
  startFrame?: number;
  /** Defaults to the remaining scene duration from startFrame. */
  durationInFrames?: number;
  /** Higher renders on top. Defaults to array order. */
  zIndex?: number;
  hidden?: boolean;
}
