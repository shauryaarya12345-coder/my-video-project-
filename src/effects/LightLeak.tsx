import type { CSSProperties, PropsWithChildren } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { FilmBurnEffectConfig, LightLeakEffectConfig } from "../types";

const POSITION_TO_ORIGIN: Record<
  NonNullable<LightLeakEffectConfig["position"]>,
  string
> = {
  "top-left": "0% 0%",
  "top-right": "100% 0%",
  "bottom-left": "0% 100%",
  "bottom-right": "100% 100%",
  center: "50% 50%",
};

/** Soft colored light-leak glow, slowly drifting across the frame. */
export const LightLeak: React.FC<
  PropsWithChildren<{ config: LightLeakEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { color = "#ffb26b", position = "top-right", intensity = 0.5 } = config;
  const drift = Math.sin((frame / fps) * 0.4) * 8;

  const style: CSSProperties = {
    pointerEvents: "none",
    background: `radial-gradient(circle at ${POSITION_TO_ORIGIN[position]}, ${color} 0%, transparent 55%)`,
    mixBlendMode: "screen",
    opacity: intensity,
    transform: `translate(${drift}px, ${-drift}px)`,
  };

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={style} />
    </AbsoluteFill>
  );
};

/** Warm, irregular film-burn edge glow — an organic cousin of the light leak. */
export const FilmBurnOverlay: React.FC<
  PropsWithChildren<{ config: FilmBurnEffectConfig }>
> = ({ config, children }) => {
  const frame = useCurrentFrame();
  const { seed = 1, intensity = 0.5 } = config;
  const flicker = 0.7 + 0.3 * Math.sin(frame * 0.6 + seed * 10);

  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 70% 90% at 0% 100%, #ff7a1a 0%, #ff3d00 25%, transparent 60%)",
          mixBlendMode: "screen",
          opacity: intensity * flicker,
        }}
      />
    </AbsoluteFill>
  );
};
