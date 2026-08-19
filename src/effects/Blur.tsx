import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { BlurEffectConfig } from "../types";

const AXIS_TRANSLATE: Record<string, (px: number) => string> = {
  left: (px) => `translateX(${-px}px)`,
  right: (px) => `translateX(${px}px)`,
  up: (px) => `translateY(${-px}px)`,
  down: (px) => `translateY(${px}px)`,
};

/** General-purpose blur: plain gaussian, directional motion-blur smear, or radial (center-sharp). */
export const Blur: React.FC<
  PropsWithChildren<{ config: BlurEffectConfig }>
> = ({ config, children }) => {
  const { pixels = 10, direction = "none" } = config;

  if (direction === "none") {
    return (
      <AbsoluteFill style={{ filter: `blur(${pixels}px)` }}>
        {children}
      </AbsoluteFill>
    );
  }

  if (direction === "radial") {
    const maskImage =
      "radial-gradient(circle at center, transparent 25%, black 85%)";
    return (
      <AbsoluteFill>
        <AbsoluteFill>{children}</AbsoluteFill>
        <AbsoluteFill
          style={{
            filter: `blur(${pixels}px)`,
            WebkitMaskImage: maskImage,
            maskImage,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  const copies = 4;
  return (
    <AbsoluteFill>
      {Array.from({ length: copies }).map((_, i) => {
        const t = i / (copies - 1);
        return (
          <AbsoluteFill
            key={i}
            style={{
              transform: AXIS_TRANSLATE[direction](t * pixels),
              opacity: 1 / copies,
              filter: `blur(${pixels * 0.15}px)`,
            }}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
