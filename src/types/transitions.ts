import type { Direction, Easing } from "./common";

/** Every transition the reusable transition system can produce (see src/transitions). */
export type TransitionName =
  | "fade"
  | "crossDissolve"
  | "slide"
  | "push"
  | "zoomIn"
  | "zoomOut"
  | "zoomTransition"
  | "blur"
  | "directionalBlur"
  | "whipPan"
  | "spin"
  | "glitch"
  | "rgbSplit"
  | "lightLeak"
  | "flash"
  | "shake"
  | "cameraMove"
  | "maskReveal"
  | "wipe"
  | "circleReveal"
  | "morph"
  | "speedRamp"
  | "cinematicZoom"
  | "motionBlur"
  | "none";

export interface TransitionConfig {
  name: TransitionName;
  /** Length of the transition itself, in frames. */
  durationInFrames?: number;
  direction?: Direction;
  /** 0-1, meaning depends on the transition (blur amount, shake amplitude, glitch strength...). */
  intensity?: number;
  easing?: Easing;
  /** Frames of overlap delay before the transition starts consuming the timeline. */
  delayFrames?: number;
  /** Use spring physics for the timing curve instead of the eased-linear default. */
  springy?: boolean;
}
