import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import type { FilmGrainEffectConfig } from "../types";

/** Animated film grain / noise overlay using an SVG feTurbulence filter that re-seeds every frame. */
export const FilmGrain: React.FC<
  PropsWithChildren<{ config: FilmGrainEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { size = 1, monochrome = true, intensity = 0.3 } = config;
  // Only used to give this instance's <filter> a unique DOM id — true randomness is fine (random(null)).
  const filterId = useMemo(
    () => `film-grain-${random(null).toString(36).slice(2)}`,
    [],
  );
  const seed = (frame * 7) % 97;

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0 }}
        >
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={0.9 / size}
              numOctaves={2}
              seed={seed}
              stitchTiles="stitch"
              result="noise"
            />
            {monochrome && (
              <feColorMatrix in="noise" type="saturate" values="0" />
            )}
          </filter>
          <rect
            width="100%"
            height="100%"
            filter={`url(#${filterId})`}
            opacity={intensity}
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
