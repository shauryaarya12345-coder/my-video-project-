import type {
  EntranceAnimationName,
  ExitAnimationName,
  LoopAnimationName,
  TransformState,
} from "../types";

type PartialTransform = Partial<TransformState>;

/**
 * Entrance functions map progress (0 = hidden, 1 = at-rest — can overshoot
 * past 1 with spring easings, which is what produces a "pop") to a transform
 * delta that gets merged on top of the layer's base transform.
 */
export const ENTRANCE_ANIMATIONS: Record<
  EntranceAnimationName,
  (progress: number, ctx: { width: number; height: number }) => PartialTransform
> = {
  none: () => ({}),
  fadeIn: (p) => ({ opacity: p }),
  slideInLeft: (p, ctx) => ({
    x: -ctx.width * 0.4 * (1 - p),
    opacity: Math.min(1, p * 1.6),
  }),
  slideInRight: (p, ctx) => ({
    x: ctx.width * 0.4 * (1 - p),
    opacity: Math.min(1, p * 1.6),
  }),
  slideInUp: (p, ctx) => ({
    y: ctx.height * 0.4 * (1 - p),
    opacity: Math.min(1, p * 1.6),
  }),
  slideInDown: (p, ctx) => ({
    y: -ctx.height * 0.4 * (1 - p),
    opacity: Math.min(1, p * 1.6),
  }),
  zoomIn: (p) => ({ scale: 0.5 + 0.5 * p, opacity: Math.min(1, p * 1.6) }),
  zoomOut: (p) => ({ scale: 1.6 - 0.6 * p, opacity: Math.min(1, p * 1.6) }),
  popIn: (p) => ({ scale: p, opacity: Math.min(1, p * 2) }),
  bounceIn: (p) => ({ scale: p, opacity: Math.min(1, p * 2) }),
  spinIn: (p) => ({
    rotate: (1 - p) * -160,
    scale: 0.4 + 0.6 * p,
    opacity: Math.min(1, p * 1.6),
  }),
  blurIn: (p) => ({ blurPx: (1 - p) * 24, opacity: p }),
  flipInX: (p) => ({
    scaleY: Math.max(0.02, p),
    opacity: Math.min(1, p * 1.8),
  }),
  flipInY: (p) => ({
    scaleX: Math.max(0.02, p),
    opacity: Math.min(1, p * 1.8),
  }),
};

/** Exit functions receive progress 0 = still at-rest, 1 = fully exited. */
export const EXIT_ANIMATIONS: Record<
  ExitAnimationName,
  (progress: number, ctx: { width: number; height: number }) => PartialTransform
> = {
  none: () => ({}),
  fadeOut: (p) => ({ opacity: 1 - p }),
  slideOutLeft: (p, ctx) => ({ x: -ctx.width * 0.4 * p, opacity: 1 - p }),
  slideOutRight: (p, ctx) => ({ x: ctx.width * 0.4 * p, opacity: 1 - p }),
  slideOutUp: (p, ctx) => ({ y: -ctx.height * 0.4 * p, opacity: 1 - p }),
  slideOutDown: (p, ctx) => ({ y: ctx.height * 0.4 * p, opacity: 1 - p }),
  zoomOutExit: (p) => ({ scale: 1 + 0.5 * p, opacity: 1 - p }),
  popOut: (p) => ({ scale: 1 - p * 0.8, opacity: 1 - p }),
  blurOut: (p) => ({ blurPx: p * 24, opacity: 1 - p }),
};

export const LOOP_ANIMATIONS: Record<
  LoopAnimationName,
  (seconds: number, amplitude: number, speedHz: number) => PartialTransform
> = {
  none: () => ({}),
  float: (s, amp, hz) => ({ y: Math.sin(s * Math.PI * 2 * hz) * amp }),
  pulse: (s, amp, hz) => ({
    scale: 1 + Math.sin(s * Math.PI * 2 * hz) * amp * 0.06,
  }),
  sway: (s, amp, hz) => ({ rotate: Math.sin(s * Math.PI * 2 * hz) * amp }),
  rotateLoop: (s, _amp, hz) => ({ rotate: (s * hz * 360) % 360 }),
  breathe: (s, amp, hz) => ({
    scale: 1 + Math.sin(s * Math.PI * 2 * hz) * amp * 0.04,
    opacity: 1 - Math.abs(Math.sin(s * Math.PI * 2 * hz)) * amp * 0.15,
  }),
};
