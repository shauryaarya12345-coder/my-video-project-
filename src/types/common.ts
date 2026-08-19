/**
 * Shared primitive types used across the editing system: easing, springs,
 * transforms and generic animation timing.
 */

export type EasingName =
  | "linear"
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | "easeInCubic"
  | "easeOutCubic"
  | "easeInOutCubic"
  | "easeInQuart"
  | "easeOutQuart"
  | "easeOutBack"
  | "easeInBack"
  | "easeOutElastic"
  | "easeOutBounce"
  | "easeOutExpo"
  | "easeInExpo";

export interface SpringPreset {
  kind: "spring";
  /** Named physics preset, or provide mass/damping/stiffness directly. */
  preset?: "gentle" | "smooth" | "bouncy" | "stiff" | "wobbly" | "molasses";
  mass?: number;
  damping?: number;
  stiffness?: number;
  overshootClamping?: boolean;
}

export type Easing = EasingName | SpringPreset;

export interface AnimationConfig {
  /** Length of the animation in frames. */
  durationInFrames?: number;
  /** Frames to wait (relative to the layer/element becoming active) before starting. */
  delayFrames?: number;
  easing?: Easing;
}

/** A fully resolved 2D transform + visual state for a layer at a given frame. */
export interface TransformState {
  x: number;
  y: number;
  scale: number;
  scaleX: number;
  scaleY: number;
  rotate: number;
  skewX: number;
  skewY: number;
  opacity: number;
  blurPx: number;
}

export const IDENTITY_TRANSFORM: TransformState = {
  x: 0,
  y: 0,
  scale: 1,
  scaleX: 1,
  scaleY: 1,
  rotate: 0,
  skewX: 0,
  skewY: 0,
  opacity: 1,
  blurPx: 0,
};

/** Partial, author-facing transform — anything omitted falls back to identity. */
export type TransformInput = Partial<TransformState> & {
  /** Convenience: x/y as percentage of composition size instead of px. */
  xPct?: number;
  yPct?: number;
};

export type Direction = "left" | "right" | "up" | "down";

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "color-dodge"
  | "color-burn"
  | "hard-light"
  | "soft-light"
  | "difference"
  | "exclusion";
