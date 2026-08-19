import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { VignetteEffectConfig } from "../types";

export const Vignette: React.FC<
  PropsWithChildren<{ config: VignetteEffectConfig }>
> = ({ config, children }) => {
  const { color = "#000000", spread = 0.6, intensity = 0.7 } = config;
  const innerStop = Math.max(0, 60 - spread * 40);

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at center, transparent ${innerStop}%, ${color} 140%)`,
          opacity: intensity,
        }}
      />
    </AbsoluteFill>
  );
};
