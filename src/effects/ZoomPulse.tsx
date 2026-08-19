import type { PropsWithChildren } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ZoomPulseEffectConfig } from "../types";

/** Rhythmic breathing zoom — subtle scale pulse, handy synced to a beat. */
export const ZoomPulse: React.FC<
  PropsWithChildren<{ config: ZoomPulseEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { amount = 0.04, speed = 1 } = config;
  const scale = 1 + Math.sin((frame / fps) * Math.PI * 2 * speed) * amount;

  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};
