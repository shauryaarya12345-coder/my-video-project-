import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { ScanlinesEffectConfig } from "../types";

export const Scanlines: React.FC<
  PropsWithChildren<{ config: ScanlinesEffectConfig }>
> = ({ config, children }) => {
  const { lineHeight = 4, opacity = 0.15 } = config;

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent ${lineHeight}px)`,
          opacity,
          mixBlendMode: "multiply",
        }}
      />
    </AbsoluteFill>
  );
};
