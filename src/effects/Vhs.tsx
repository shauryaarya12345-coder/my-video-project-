import type { PropsWithChildren } from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { VhsEffectConfig } from "../types";
import { FilmGrain } from "./FilmGrain";
import { RgbSplit } from "./RgbSplit";

/** Retro VHS look: chromatic aberration + scanlines + grain + horizontal tracking jitter. */
export const Vhs: React.FC<PropsWithChildren<{ config: VhsEffectConfig }>> = ({
  config,
  children,
}) => {
  const frame = useCurrentFrame();
  const { intensity = 0.6 } = config;
  const trackingJitter =
    noise2D("vhs-tracking", frame * 0.3, 0) * 4 * intensity;

  return (
    <AbsoluteFill
      style={{
        filter: `saturate(${1.1 + intensity * 0.2}) contrast(${1.05 + intensity * 0.1})`,
      }}
    >
      <AbsoluteFill style={{ transform: `translateX(${trackingJitter}px)` }}>
        <RgbSplit config={{ name: "rgbSplit", offsetPx: 1.5 + intensity * 2 }}>
          <FilmGrain
            config={{ name: "filmGrain", intensity: 0.18 * intensity }}
          >
            {children}
          </FilmGrain>
        </RgbSplit>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent 3px)",
          opacity: 0.12 * intensity,
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};
