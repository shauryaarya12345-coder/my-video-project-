import { useMemo } from "react";
import type { CSSProperties } from "react";
import { IDENTITY_TRANSFORM } from "../types";
import type { LayerAnimation, TransformInput, TransformState } from "../types";
import {
  ENTRANCE_ANIMATIONS,
  EXIT_ANIMATIONS,
  LOOP_ANIMATIONS,
} from "./layerAnimations";
import { computeProgress } from "./progress";

const mergeTransform = (
  base: TransformState,
  delta: Partial<TransformState>,
): TransformState => ({
  x: base.x + (delta.x ?? 0),
  y: base.y + (delta.y ?? 0),
  scale: base.scale * (delta.scale ?? 1),
  scaleX: base.scaleX * (delta.scaleX ?? 1),
  scaleY: base.scaleY * (delta.scaleY ?? 1),
  rotate: base.rotate + (delta.rotate ?? 0),
  skewX: base.skewX + (delta.skewX ?? 0),
  skewY: base.skewY + (delta.skewY ?? 0),
  opacity: base.opacity * (delta.opacity ?? 1),
  blurPx: base.blurPx + (delta.blurPx ?? 0),
});

export const resolveBaseTransform = (
  input: TransformInput | undefined,
  compWidth: number,
  compHeight: number,
): TransformState => {
  if (!input) return IDENTITY_TRANSFORM;
  const xFromPct =
    input.xPct !== undefined ? (input.xPct / 100) * compWidth : undefined;
  const yFromPct =
    input.yPct !== undefined ? (input.yPct / 100) * compHeight : undefined;
  return {
    ...IDENTITY_TRANSFORM,
    ...input,
    x: input.x ?? xFromPct ?? IDENTITY_TRANSFORM.x,
    y: input.y ?? yFromPct ?? IDENTITY_TRANSFORM.y,
  };
};

/**
 * Resolves a layer's fully animated transform (position/scale/rotation/skew/
 * opacity/blur) at a given local frame, combining a static base transform
 * with entrance, exit and continuous loop animations.
 */
export const useLayerTransform = ({
  base,
  animation,
  localFrame,
  durationInFrames,
  fps,
  compWidth,
  compHeight,
}: {
  base: TransformState;
  animation?: LayerAnimation;
  localFrame: number;
  durationInFrames: number;
  fps: number;
  compWidth: number;
  compHeight: number;
}): TransformState => {
  return useMemo(() => {
    let result = base;
    const ctx = { width: compWidth, height: compHeight };

    if (animation?.entrance && animation.entrance.name !== "none") {
      const {
        name,
        durationInFrames: durF = 20,
        delayFrames = 0,
        easing,
      } = animation.entrance;
      const progress = computeProgress({
        frame: localFrame,
        delayFrames,
        durationInFrames: durF,
        easing,
        fps,
        clamp: false,
      });
      result = mergeTransform(result, ENTRANCE_ANIMATIONS[name](progress, ctx));
    }

    if (animation?.exit && animation.exit.name !== "none") {
      const {
        name,
        durationInFrames: durF = 20,
        delayFrames = 0,
        easing,
      } = animation.exit;
      const exitStart = durationInFrames - delayFrames - durF;
      if (localFrame >= exitStart) {
        const progress = computeProgress({
          frame: localFrame - exitStart,
          delayFrames: 0,
          durationInFrames: durF,
          easing,
          fps,
        });
        result = mergeTransform(result, EXIT_ANIMATIONS[name](progress, ctx));
      }
    }

    if (animation?.loop && animation.loop.name !== "none") {
      const { name, amplitude = 10, speedHz = 0.5 } = animation.loop;
      result = mergeTransform(
        result,
        LOOP_ANIMATIONS[name](localFrame / fps, amplitude, speedHz),
      );
    }

    return result;
  }, [
    base,
    animation,
    localFrame,
    durationInFrames,
    fps,
    compWidth,
    compHeight,
  ]);
};

/** Turns a resolved TransformState into a CSS transform + filter + opacity style. */
export const transformToCss = (t: TransformState): CSSProperties => ({
  transform: `translate(${t.x}px, ${t.y}px) rotate(${t.rotate}deg) skew(${t.skewX}deg, ${t.skewY}deg) scale(${t.scale * t.scaleX}, ${t.scale * t.scaleY})`,
  opacity: t.opacity,
  filter: t.blurPx > 0.01 ? `blur(${t.blurPx}px)` : undefined,
});
