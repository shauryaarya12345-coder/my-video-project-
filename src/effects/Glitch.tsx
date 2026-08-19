import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { noise2D } from "@remotion/noise";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  RGB_FILTER_IDS,
  RgbChannelFilters,
} from "../transitions/custom/RgbChannelFilters";
import type { GlitchEffectConfig } from "../types";

/** Continuous digital-glitch look for a layer's whole duration — periodic RGB-split slice bursts. */
export const Glitch: React.FC<
  PropsWithChildren<{ config: GlitchEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { sliceCount = 6, frequency = 0.35, intensity = 0.7 } = config;

  // Deterministic organic "is a burst happening right now" gate driven by simplex noise.
  const burstNoise = noise2D("glitch-burst", frame * 0.08, 0);
  const isBursting = burstNoise > 1 - frequency * 2;
  const burstStrength = isBursting
    ? Math.min(1, (burstNoise - (1 - frequency * 2)) * 6)
    : 0;

  const slices = useMemo(
    () =>
      Array.from({ length: sliceCount }).map((_, i) => ({
        topPct: (i / sliceCount) * 100,
        heightPct: 100 / sliceCount,
      })),
    [sliceCount],
  );

  if (burstStrength <= 0.02) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  return (
    <AbsoluteFill>
      <RgbChannelFilters />
      <AbsoluteFill>{children}</AbsoluteFill>
      {slices.map((slice, i) => {
        const jitter = noise2D(`glitch-slice-${i}`, frame * 0.5, 0);
        const xOffset = jitter * 60 * intensity * burstStrength;
        const channel = i % 2 === 0 ? RGB_FILTER_IDS.red : RGB_FILTER_IDS.blue;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: `${slice.topPct}%`,
              left: 0,
              width: "100%",
              height: `${slice.heightPct}%`,
              overflow: "hidden",
              transform: `translateX(${xOffset}px)`,
              filter: `url(#${channel})`,
              mixBlendMode: "screen",
              opacity: 0.8 * burstStrength,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: `-${slice.topPct}%`,
                left: 0,
                width: "100%",
                height: `${(100 / slice.heightPct) * 100}%`,
              }}
            >
              {children}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
