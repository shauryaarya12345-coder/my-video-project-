import type { PropsWithChildren } from "react";
import { AbsoluteFill } from "remotion";
import type { LensBlurEffectConfig } from "../types";

/** Tilt-shift style lens blur: a sharp focus band with blur increasing toward the edges. */
export const LensBlur: React.FC<
  PropsWithChildren<{ config: LensBlurEffectConfig }>
> = ({ config, children }) => {
  const { focusPct = 50, strength = 12 } = config;
  const bandStart = Math.max(0, focusPct - 22);
  const bandEnd = Math.min(100, focusPct + 22);
  const maskImage = `linear-gradient(to bottom, black 0%, transparent ${bandStart}%, transparent ${bandEnd}%, black 100%)`;

  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: `blur(${strength}px)`,
          WebkitMaskImage: maskImage,
          maskImage,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
