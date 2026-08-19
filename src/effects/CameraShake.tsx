import type { PropsWithChildren } from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { CameraShakeEffectConfig } from "../types";

/** Continuous hand-held camera shake for a layer's whole duration. */
export const CameraShake: React.FC<
  PropsWithChildren<{ config: CameraShakeEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { amplitudePx = 8, speed = 1, rotation = true } = config;
  const t = frame * 0.05 * speed;
  const dx = noise2D("shake-x", t, 0) * amplitudePx;
  const dy = noise2D("shake-y", t, 100) * amplitudePx;
  const rot = rotation ? noise2D("shake-r", t, 200) * amplitudePx * 0.15 : 0;

  return (
    <AbsoluteFill
      style={{ transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)` }}
    >
      {children}
    </AbsoluteFill>
  );
};
