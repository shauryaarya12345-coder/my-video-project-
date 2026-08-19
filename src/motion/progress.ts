import { interpolate, spring } from "remotion";
import type { Easing, EasingName } from "../types";
import { resolveEasing } from "./easings";
import { isSpring, resolveSpringConfig } from "./springs";

/**
 * Resolves a 0-1 animation progress value at `frame`, honoring either a
 * classic eased-interpolation timing or spring physics — the two timing
 * models used throughout the motion toolkit.
 */
export const computeProgress = ({
  frame,
  delayFrames = 0,
  durationInFrames = 20,
  easing,
  fps,
  clamp = true,
}: {
  frame: number;
  delayFrames?: number;
  durationInFrames?: number;
  easing?: Easing;
  fps: number;
  clamp?: boolean;
}): number => {
  if (isSpring(easing)) {
    return spring({
      frame: frame - delayFrames,
      fps,
      config: resolveSpringConfig(easing),
      durationInFrames,
    });
  }
  const easingName =
    typeof easing === "string" ? (easing as EasingName) : undefined;
  return interpolate(
    frame,
    [delayFrames, delayFrames + durationInFrames],
    [0, 1],
    {
      easing: resolveEasing(easingName),
      extrapolateLeft: clamp ? "clamp" : "extend",
      extrapolateRight: clamp ? "clamp" : "extend",
    },
  );
};
